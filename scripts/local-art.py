"""Render private museum illustrations, with no network access."""
import base64
import io
import json
import os
import sys
import torch
from diffusers import StableDiffusionPipeline, DPMSolverMultistepScheduler

device = "mps" if torch.backends.mps.is_available() else "cpu"
torch.set_num_threads(4)
total_gb = (os.sysconf("SC_PAGE_SIZE") * os.sysconf("SC_PHYS_PAGES")) / (1024 ** 3)
low_mem = total_gb <= 12


class LocalPipeline(StableDiffusionPipeline):
    @property
    def _execution_device(self):
        return torch.device(device)


def load_pipe():
    p = LocalPipeline.from_pretrained(
        ".local-ai/art",
        variant="fp16",
        local_files_only=True,
        use_safetensors=True,
        torch_dtype=torch.float16,
    )
    p.scheduler = DPMSolverMultistepScheduler.from_config(p.scheduler.config)
    p.text_encoder.float()
    if not low_mem:
        dtype = torch.float16 if device == "mps" else torch.float32
        p.unet.to(device, dtype=dtype)
        p.vae.cpu().float()
        p.safety_checker.float()
    return p


def check_step(_pipe, step, _timestep, state):
    if not torch.isfinite(state["latents"]).all():
        raise ValueError(f"Invalid values at step {step}")
    return state


def render_one(pipe, scene):
    cover = scene["cover"]
    kind = (
        "wide cinematic landscape, dramatic light"
        if cover
        else "museum product photo of a single artifact, dark background, studio lighting"
    )
    prompt = f'{kind}, {scene["subject"][:210]}, {scene["style"][:100]}, detailed, realistic'

    with torch.inference_mode():
        pos, neg = pipe.encode_prompt(
            prompt,
            "cpu",
            1,
            True,
            negative_prompt="people, nude, violence, letters, watermark, text, cartoon, low quality",
        )

    dtype = torch.float16 if device == "mps" else torch.float32
    if low_mem:
        pipe.text_encoder = None
        pipe.unet.to(device, dtype=dtype)

    result = pipe(
        prompt_embeds=pos.to(device, dtype),
        negative_prompt_embeds=neg.to(device, dtype),
        callback_on_step_end=check_step,
        output_type="latent",
        height=320 if cover else 384,
        width=512 if cover else 384,
        num_inference_steps=10,
        guidance_scale=7,
    )

    with torch.inference_mode():
        latents = result.images.cpu().float()
        if not torch.isfinite(latents).all():
            raise ValueError("Invalid latent")
        if low_mem:
            pipe.unet = None
            if device == "mps":
                torch.mps.empty_cache()
            pipe.vae.cpu().float()
        decoded = pipe.vae.decode(
            latents / pipe.vae.config.scaling_factor, return_dict=False
        )[0]
        if not torch.isfinite(decoded).all():
            raise ValueError("Invalid decoded image")
        if low_mem:
            pipe.safety_checker.float()
        checked, flagged = pipe.run_safety_checker(
            decoded, "cpu", pipe.safety_checker.dtype
        )
        image = pipe.image_processor.postprocess(checked, output_type="pil")[0]

    if not flagged or flagged[0]:
        raise ValueError("Illustration withheld")
    if image.entropy() < 1:
        raise ValueError("Empty image")
    output = io.BytesIO()
    image.save(output, format="WEBP", quality=90)
    return "data:image/webp;base64," + base64.b64encode(output.getvalue()).decode()


if "--worker" in sys.argv:
    cached_pipe = load_pipe()
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            if low_mem and (
                cached_pipe.text_encoder is None or cached_pipe.unet is None
            ):
                cached_pipe = load_pipe()
            data = render_one(cached_pipe, json.loads(line))
            print("RESULT " + data, flush=True)
        except Exception as exc:
            print("ERROR " + str(exc), flush=True)
else:
    print("RESULT " + render_one(load_pipe(), json.load(sys.stdin)), flush=True)

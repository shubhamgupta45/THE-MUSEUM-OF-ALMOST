#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p .local-ai/art
cd .local-ai/art
fetch_asset(){
  local file="$1"
  test -s "$file" && return 0
  mkdir -p "$(dirname "$file")"
  curl --retry 3 --connect-timeout 40 --max-time 1500 -fsSL "https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5/resolve/451f4fe16113bff5a5d2269ed5ad43b0592e9a14/$file" -o "$file.part" && mv "$file.part" "$file"
}
export -f fetch_asset
printf '%s\n' unet/diffusion_pytorch_model.fp16.safetensors safety_checker/model.fp16.safetensors text_encoder/model.fp16.safetensors vae/diffusion_pytorch_model.fp16.safetensors model_index.json feature_extractor/preprocessor_config.json safety_checker/config.json scheduler/scheduler_config.json text_encoder/config.json tokenizer/merges.txt tokenizer/special_tokens_map.json tokenizer/tokenizer_config.json tokenizer/vocab.json unet/config.json vae/config.json | xargs -P 4 -n1 bash -ec 'fetch_asset "$1"' _

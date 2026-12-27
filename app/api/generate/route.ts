import { localGeneration } from "../../../lib/local";
import { requestSchema } from "../../../lib/creation";
import { generate, illustrate } from "../../../lib/generator";
export const maxDuration = 240;
let reset = 0,
  remaining = 0;
const reply = (body: object, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (
    !origin ||
    !URL.canParse(origin) ||
    !["http:", "https:"].includes(new URL(origin).protocol) ||
    new URL(origin).host !== req.headers.get("host") ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return reply({ error: "Invalid origin or format." }, 403);
  const length = Number(req.headers.get("content-length"));
  if (!length || length > 12000)
    return reply({ error: "Invalid request length." }, 413);
  const parsed = requestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return reply({ error: "Check the premise and try again." }, 400);
  const local = process.env.LOCAL_AI === "1";
  const key = process.env.OPENAI_API_KEY || "";
  if (!key && !local)
    return reply(
      { error: "Generation is offline. The server needs OPENAI_API_KEY." },
      503,
    );
  if (Date.now() >= reset) {
    reset = Date.now() + 3600000;
    remaining = 30;
  }
  if (remaining <= 0)
    return reply({ error: "Hourly generation limit reached. Try later." }, 429);
  remaining--;
  try {
    const input = parsed.data;
    if (local) return reply(await localGeneration(input));
    return reply(
      "idea" in input
        ? { world: await generate(input, key) }
        : { image: await illustrate(input, key) },
    );
  } catch (e) {
    return reply(
      {
        error:
          e instanceof Error && e.message === "Busy"
            ? "Another generation is in progress. Try again shortly."
            : e instanceof Error && e.message === "Conflict"
              ? "The consistency review found conflicting evidence. Try a more specific premise."
              : local
                ? "Local generation failed. Check model setup and available memory."
                : "Generation failed. Check provider access or try again later.",
      },
      502,
    );
  }
}

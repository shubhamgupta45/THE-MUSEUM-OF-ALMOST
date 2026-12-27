import { z } from "zod";
import { validate, type World } from "./schema";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
const t = z.string().min(1);
export const historySchema = z.object({
  premise: t,
  question: t,
  events: z
    .array(
      z.object({
        id: t,
        year: z.int(),
        title: t,
        description: t,
        consequence: t,
      }),
    )
    .length(5),
});
export const evidenceSchema = z.object({
  items: z
    .array(
      z.object({
        id: t,
        year: z.int(),
        creator: t,
        note: t,
        transcript: z.string(),
        clue: z.string(),
        resolution: z.string(),
      }),
    )
    .length(5),
});
export async function complete<T>(
  format: z.ZodType<T>,
  prompt: string,
  key: string,
  send = fetch,
) {
  if (!key) throw Error("Set OPENAI_API_KEY for private drafting");
  if (prompt.length > 24000) throw Error("Brief too long");
  const json = z.toJSONSchema(format);
  delete json.$schema;
  for (let attempt = 0; attempt < 2; attempt++) {
    const r = await send("https://api.openai.com/v1/responses", {
      method: "POST",
      signal: AbortSignal.timeout(90000),
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        store: false,
        max_output_tokens: 3200,
        input: prompt,
        text: {
          format: {
            type: "json_schema",
            name: "museum",
            strict: true,
            schema: json,
          },
        },
      }),
    });
    if (!attempt && (r.status === 429 || r.status === 503)) {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      continue;
    }
    if (!r.ok) throw Error("Provider HTTP " + r.status);
    const data = await r.json();
    if (data.status !== "completed") throw Error("Incomplete response");
    const result = data.output.find(
      (o: { type: string }) => o.type === "message",
    )?.content?.[0];
    if (result?.type !== "output_text") throw Error("No structured draft");
    return format.parse(JSON.parse(result.text));
  }
  throw Error("No response");
}
export async function draft(
  world: World,
  stage: "history" | "evidence",
  dir: string,
  key: string,
  send = fetch,
) {
  const file = dir + "/" + world.id + "-" + stage + ".json";
  if (existsSync(file))
    throw Error("Draft exists. Review or archive it first.");
  const w = structuredClone(world);
  const instruction =
    "Write concise speculative museum fiction. Respect locked rules, divergence, object imagery and causes. Preserve IDs, dates, order and titles. Explain each event through the last. ";
  if (stage === "history") {
    const h = await complete(
      historySchema,
      instruction +
        "Draft premise, mystery and five events for " +
        JSON.stringify(world),
      key,
      send,
    );
    w.premise = h.premise;
    w.question = h.question;
    h.events.forEach((e, i) => {
      const old = w.events[i];
      if (old.id !== e.id || old.year !== e.year || old.title !== e.title)
        throw Error("History changed locked fields");
      Object.assign(old, e);
    });
  } else {
    const history = validate({
      ...JSON.parse(readFileSync(dir + "/" + w.id + "-history.json", "utf8")),
      status: "approved",
    });
    if (history.id !== w.id || history.revision !== w.revision)
      throw Error("Wrong history revision");
    w.events = history.events;
    w.question = history.question;
    w.premise = history.premise;
    const e = await complete(
      evidenceSchema,
      instruction +
        "Write evidence notes with origins and significance. Include full document transcripts. Follow trail order for clue questions and resolve the mystery in the final step. Use empty strings for inapplicable fields. " +
        JSON.stringify(w),
      key,
      send,
    );
    e.items.forEach(
      ({ id, year, creator, note, transcript, clue, resolution }, i) => {
        const x = w.items[i];
        if (x.id !== id || x.year !== year)
          throw Error("Evidence changed locked fields");
        x.creator = creator;
        x.note = note;
        if (x.type === "Document") x.transcript = transcript;
        if (x.clue) x.clue = clue;
        if (x.resolution) x.resolution = resolution;
      },
    );
  }
  const reviewed = validate(w);
  writeFileSync(
    file,
    JSON.stringify({ ...reviewed, status: "draft" }, null, 2),
    { flag: "wx", mode: 0o600 },
  );
}

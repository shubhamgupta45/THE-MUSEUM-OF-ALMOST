import { test } from "node:test";
import assert from "node:assert/strict";
import { generate, illustrate } from "../lib/generator";
import { worlds } from "../lib/catalog";
import { story, pictures } from "../lib/creation";
import { readFileSync } from "node:fs";
const w = worlds[0];
const entry = {
  title: w.title,
  summary: w.premise,
  style: "silver",
  landscape: "lunar city",
  rules: w.rules,
  divergence: w.divergence,
  events: w.events.map((e) => ({ ...e, history: e.description })),
  artifacts: w.items
    .filter((x) => x.type === "Artifact")
    .map((x) => ({ ...x, appearance: "silver object" })),
  documents: w.items.filter((x) => x.type === "Document"),
};
const input = { idea: w.premise, tone: "Mysterious" as const };
function provider(consistent: boolean) {
  let n = 0;
  return async () =>
    Response.json({
      status: "completed",
      output: [
        {
          type: "message",
          content: [
            {
              type: "output_text",
              text: JSON.stringify(
                n++ ? { consistent, reason: "review" } : entry,
              ),
            },
          ],
        },
      ],
    });
}
test("visitor generation requires coherent records and a passing review", async () => {
  assert.throws(() =>
    story.parse({ ...entry, events: [...entry.events].reverse() }),
  );
  assert.throws(() => story.parse({ ...entry, documents: [] }));
  await assert.rejects(generate(input, "test", provider(false)), /Conflict/);
  const scenes = pictures(await generate(input, "test", provider(true)));
  assert.equal(scenes.length, 4);
  assert.ok(scenes.every((s) => s.style === "silver"));
  await assert.rejects(
    illustrate(scenes[0], "test", async () => Response.json({ data: [] })),
  );
  const image = await illustrate(scenes[0], "test", async () =>
    Response.json({
      data: [{ b64_json: readFileSync("public/key.webp", "base64") }],
    }),
  );
  assert.match(image, /^data:image\/webp;base64,/);
});

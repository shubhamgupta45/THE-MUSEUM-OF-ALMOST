import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { worlds } from "../lib/catalog";
import { publication } from "../lib/publication";
import { complete, historySchema, draft } from "../lib/editor";
const w = worlds[0];
test("publication rejects missing media, duplicate accession, invalid world and pending rights", () => {
  publication(worlds);
  const pending = structuredClone(worlds);
  pending[0].assets[0].rights = "pending";
  assert.throws(() => publication(pending, true), /Rights review pending/);
  for (const mutate of [
    (x: typeof w) => (x.assets[0].path = "/missing.webp"),
    (x: typeof w) => (x.items[0].accession = x.items[1].accession),
    (x: typeof w) => (x.related = x.id),
  ]) {
    const copy = structuredClone(worlds);
    mutate(copy[0]);
    assert.throws(() => publication(copy));
  }
});
test("no credentials, incomplete and malformed responses fail closed", async () => {
  await assert.rejects(complete(historySchema, "", ""));
  for (const response of [
    { status: "incomplete" },
    {
      status: "completed",
      output: [
        { type: "message", content: [{ type: "output_text", text: "{}" }] },
      ],
    },
  ]) {
    await assert.rejects(
      complete(historySchema, "", "test", async () => Response.json(response)),
    );
  }
});
test("private drafts retry once, persist and refuse duplicates or changed dates", async () => {
  const dir = mkdtempSync(tmpdir() + "/almost-");
  let n = 0;
  const result = (value: unknown) =>
    Response.json({
      status: "completed",
      output: [
        {
          type: "message",
          content: [{ type: "output_text", text: JSON.stringify(value) }],
        },
      ],
    });
  try {
    const send = async () =>
      ++n === 1 ? new Response("", { status: 429 }) : result(w);
    await draft(w, "history", dir, "test", send);
    await assert.rejects(draft(w, "history", dir, "test", send));
    assert.equal(n, 2);
    const items = w.items.map((x) => ({
      transcript: "",
      clue: "",
      resolution: "",
      ...x,
    }));
    await assert.rejects(
      draft(w, "evidence", dir, "test", async () =>
        result({ items: items.map((x) => ({ ...x, year: 1 })) }),
      ),
    );
    await draft(w, "evidence", dir, "test", async () => result({ items }));
    assert.equal(
      JSON.parse(readFileSync(dir + "/luna-evidence.json", "utf8")).status,
      "draft",
    );
  } finally {
    rmSync(dir, { recursive: true });
  }
});

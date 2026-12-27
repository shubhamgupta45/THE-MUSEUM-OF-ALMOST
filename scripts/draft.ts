import { draft } from "../lib/editor";
import { find } from "../lib/catalog";
import { mkdirSync } from "node:fs";
async function main() {
  const w = find(process.argv[2]),
    stage = process.argv[3];
  if (!w || !["history", "evidence"].includes(stage))
    throw Error("Expected world ID and history or evidence");
  if (!process.env.OPENAI_API_KEY)
    throw Error("Set OPENAI_API_KEY for private drafting");
  mkdirSync("drafts", { recursive: true });
  console.log("Generating", w.id, stage);
  await draft(
    w,
    stage as "history" | "evidence",
    "drafts",
    process.env.OPENAI_API_KEY,
  );
  console.log("Validated private draft. Review before publication.");
}
main().catch((e) => {
  console.error(
    "Draft stopped:",
    e instanceof Error &&
      /^(Expected|Set OPENAI|Provider HTTP|Draft exists|Incomplete)/.test(
        e.message,
      )
      ? e.message
      : "Review input, connection and schema. No publication changes.",
  );
  process.exitCode = 1;
});

import type { World } from "./schema";
import { readFileSync } from "node:fs";
export function publication(worlds: World[], release = false) {
  const unique = (fields: string[]) => {
    if (new Set(fields).size !== fields.length)
      throw Error("Duplicate identifier " + fields.join(","));
  };
  if (worlds.length !== 3) throw Error("Expected three exhibitions");
  unique(worlds.map((w) => w.slug));
  unique(worlds.flatMap((w) => w.items.map((x) => x.accession)));
  unique(worlds.flatMap((w) => w.assets.map((a) => a.path)));
  for (const w of worlds) {
    if (w.id !== w.slug || !worlds.some((y) => y !== w && y.id === w.related))
      throw Error(w.id + " invalid world link");
    if (w.assets[0].id !== w.id) throw Error(w.id + " missing cover");
    for (const a of w.assets) {
      const image = readFileSync("public" + a.path);
      if (
        image.toString("ascii", 8, 16) !== "WEBPVP8 " ||
        (image.readUInt16LE(26) & 16383) !== a.width ||
        (image.readUInt16LE(28) & 16383) !== a.height
      )
        throw Error("Invalid lossy WebP " + a.path);
      if (release && a.rights !== "cleared")
        throw Error("Rights review pending " + a.path);
    }
  }
}

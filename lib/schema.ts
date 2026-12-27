import { z } from "zod";
const text = z.string().trim().min(1),
  id = text.regex(/^[a-z0-9-]+$/),
  year = z.int();
const base = {
  id,
  slug: id,
  accession: text,
  title: text,
  creator: text,
  year,
  event: id,
  origin: text,
  note: text,
  related: z.array(id).min(1),
  clue: text.optional(),
  resolution: text.optional(),
};
export const schema = z.object({
  id,
  slug: id,
  title: text,
  premise: text,
  divergence: text,
  rules: z.array(text).length(3),
  question: text,
  related: id,
  revision: z.int().positive(),
  status: z.literal("approved"),
  origin: text,
  trail: z.array(id).min(3),
  events: z
    .array(
      z.object({
        id,
        year,
        sequence: year,
        title: text,
        description: text,
        consequence: text,
        causes: z.array(id),
      }),
    )
    .length(5),
  items: z
    .array(
      z.discriminatedUnion("type", [
        z.object({
          ...base,
          type: z.literal("Artifact"),
          asset: id,
          material: text,
        }),
        z.object({ ...base, type: z.literal("Document"), transcript: text }),
      ]),
    )
    .length(5),
  assets: z
    .array(
      z.object({
        id,
        path: text.regex(/^\/[a-z0-9-]+\.webp$/),
        alt: text,
        width: z.int().positive(),
        height: z.int().positive(),
        origin: text,
        rights: z.enum(["pending", "cleared"]),
      }),
    )
    .length(4),
});
export type World = z.infer<typeof schema>;
export type Item = World["items"][number];
export function validate(data: unknown) {
  const w = schema.parse(data);
  function check(ok: unknown, field: string) {
    if (!ok) throw Error(w.id + " / " + field);
  }
  for (const list of [w.events, w.assets, w.items])
    check(new Set(list.map((x) => x.id)).size === list.length, "duplicate IDs");
  check(new Set(w.trail).size === w.trail.length, "trail cycle");
  check(
    w.items.filter((x) => x.type === "Artifact").length === 3,
    "artifact count",
  );
  w.events.forEach((e, i) => {
    check(
      e.sequence === i + 1 &&
        (!i || (e.year > w.events[i - 1].year && e.causes.length)) &&
        e.causes.every((c) => w.events.slice(0, i).some((p) => p.id === c)),
      e.id + " chronology",
    );
    check(
      w.items.some((x) => x.event === e.id && x.year === e.year),
      e.id + " evidence",
    );
  });
  for (const x of w.items) {
    check(
      x.slug === x.id &&
        x.related.every((r) => r !== x.id && w.items.some((y) => y.id === r)),
      x.id + " references",
    );
    check(x.type !== "Artifact" || x.asset === x.id, x.id + " asset");
  }
  for (const key of [
    w.id,
    ...w.items.filter((x) => x.type === "Artifact").map((x) => x.id),
  ])
    check(
      w.assets.some((a) => a.id === key && a.path === "/" + key + ".webp"),
      key + " media",
    );
  const steps = w.trail.map((k) => w.items.find((x) => x.id === k));
  check(new Set(steps.map((x) => x?.type)).size === 2, "trail types");
  steps.forEach((x, i) =>
    check(
      i === steps.length - 1
        ? x?.resolution
        : x?.clue && x.related.includes(w.trail[i + 1]),
      "trail " + i,
    ),
  );
  return w;
}

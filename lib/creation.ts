import { z } from "zod";
const text = z.string().trim().min(1).max(1200);
export const premise = z.string().trim().min(12).max(600);
export const tones = [
  "Mysterious",
  "Optimistic",
  "Melancholic",
  "Surreal",
] as const;
export const brief = z.object({ idea: premise, tone: z.enum(tones) });
const event = z.object({
  year: z.int().min(1).max(99999),
  title: text,
  history: text,
  consequence: text,
});
const record = z.object({ title: text, creator: text, note: text });
export const story = z
  .object({
    title: text,
    summary: text,
    divergence: text,
    rules: z.array(text).length(3),
    style: text,
    landscape: text,
    events: z.array(event).length(5),
    artifacts: z
      .array(record.extend({ material: text, appearance: text }))
      .length(3),
    documents: z.array(record.extend({ transcript: text })).length(2),
  })
  .superRefine((v, ctx) => {
    const entries = [...v.events, ...v.artifacts, ...v.documents];
    if (
      new Set(entries.map((x) => x.title.toLowerCase())).size !== 10 ||
      new Set(v.rules).size !== 3
    )
      ctx.addIssue({ code: "custom", message: "Duplicate records" });
    if (v.events.some((e, i) => i > 0 && e.year <= v.events[i - 1].year))
      ctx.addIssue({ code: "custom", message: "Invalid chronology" });
  });
export type Story = z.infer<typeof story>;
export const illustration = z.object({
  style: text,
  subject: text,
  cover: z.boolean(),
});
export const requestSchema = z.union([brief.strict(), illustration.strict()]);
export type Creation = {
  id: string;
  world: Story;
  images: Record<string, string>;
};
export function evidence(w: Story, index: number) {
  return index % 2 ? w.documents[(index - 1) / 2] : w.artifacts[index / 2];
}
export function pictures(w: Story) {
  return [
    w.landscape,
    ...w.artifacts.map(
      (a) => a.title + ", " + a.material + ", " + a.appearance,
    ),
  ].map((subject, i) => ({
    style: w.style,
    subject: subject.slice(0, 1200),
    cover: i === 0,
  }));
}

import { find, route, worlds } from "../../../../../lib/catalog";
import { Media } from "../../../../media";
import Link from "next/link";
import { notFound } from "next/navigation";
export const dynamicParams = false;
export function generateStaticParams() {
  return worlds.flatMap((w) =>
    w.items.map((x) => ({ world: w.slug, item: x.slug })),
  );
}
type Props = { params: Promise<{ world: string; item: string }> };
async function read({ params }: Props) {
  const { world, item } = await params,
    w = find(world) ?? notFound(),
    x = w.items.find((x) => x.slug === item) ?? notFound();
  return { w, x };
}
export async function generateMetadata(p: Props) {
  return { title: (await read(p)).x.title + " · Fictional evidence" };
}
export default async function Evidence(p: Props) {
  const { w, x } = await read(p),
    e = w.events.find((e) => e.id === x.event)!,
    next = find(w.related);
  return (
    <div className="wrap">
      <Link href={route(w)}>← {w.title}</Link>
      <div className="split">
        <div>
          <small>
            {x.origin} · {x.type} · {x.accession}
          </small>
          <h1>{x.title}</h1>
          <p>
            {x.creator} · {x.year}
          </p>
          {x.type === "Artifact" && <p>{x.material} · AI illustration</p>}
          <h3>Curator’s note</h3>
          <p>{x.note}</p>
          <Link href={route(w) + "#" + e.id}>View event · {e.title} ↗</Link>
          {x.resolution && (
            <>
              <h3>Investigation resolved</h3>
              <p>{x.resolution}</p>
              {next && (
                <Link href={route(next)}>Next exhibition · {next.title} →</Link>
              )}
            </>
          )}
          {x.related.map((id) => {
            const r = w.items.find((y) => y.id === id)!;
            return (
              <Link key={id} className="line" href={route(w, r)}>
                {x.clue || "Related evidence"} · {r.title} →
              </Link>
            );
          })}
        </div>
        {x.type === "Artifact" ? (
          <Media hero asset={w.assets.find((a) => a.id === x.asset)!} />
        ) : (
          <section className="paper">
            <small>Fictional transcript · {x.year}</small>
            <h3>{x.title}</h3>
            {x.transcript}
          </section>
        )}
      </div>
    </div>
  );
}

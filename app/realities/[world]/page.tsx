import { find, route, worlds } from "../../../lib/catalog";
import { Hero } from "../../gallery";
import { Media } from "../../media";
import Link from "next/link";
import { notFound } from "next/navigation";
export const dynamicParams = false;
export function generateStaticParams() {
  return worlds.map((w) => ({ world: w.slug }));
}
type Props = { params: Promise<{ world: string }> };
export async function generateMetadata({ params }: Props) {
  return {
    title: find((await params).world)?.title + " · Fictional exhibition",
  };
}
export default async function Room({ params }: Props) {
  const w = find((await params).world) ?? notFound();
  const next = find(w.related);
  return (
    <>
      <Hero w={w} />
      <div className="wrap">
        <small>{w.origin} · AI illustrations</small>
        <h2>{w.question}</h2>
        <p>{w.divergence}</p>
        <details>
          <summary>Three rules of this world</summary>
          <ol>
            {w.rules.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </details>
        <div className="line">
          <a href="#history">History ↓</a>
          <a href="#artifacts">Artifacts ↓</a>
          <a href="#documents">Documents ↓</a>
        </div>
        <h2 id="history">Historical timeline</h2>
        {w.events.map((e) => {
          const item = w.items.find((x) => x.event === e.id)!;
          return (
            <article id={e.id} key={e.id}>
              <strong>{e.year}</strong>
              <div>
                <h3>{e.title}</h3>
                <p>
                  {e.description} {e.consequence}
                </p>
                <Link href={route(w, item)}>{item.title} ↗</Link>
              </div>
            </article>
          );
        })}
        {(["Artifact", "Document"] as const).map((type) => (
          <section key={type}>
            <h2 id={type.toLowerCase() + "s"}>{type}s</h2>
            <div className="grid3">
              {w.items
                .filter((x) => x.type === type)
                .map((x) => (
                  <Link className="card" key={x.id} href={route(w, x)}>
                    {x.type === "Artifact" ? (
                      <div className="frame">
                        <Media
                          asset={w.assets.find((a) => a.id === x.asset)!}
                        />
                      </div>
                    ) : (
                      <small>{x.creator}</small>
                    )}
                    <h3>{x.title} ↗</h3>
                    <p>{x.accession}</p>
                  </Link>
                ))}
            </div>
          </section>
        ))}
        {next && (
          <Link className="line" href={route(next)}>
            Next exhibition · {next.title} →
          </Link>
        )}
      </div>
    </>
  );
}

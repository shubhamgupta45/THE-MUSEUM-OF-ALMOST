import { Media } from "./media";
import { Slider } from "./slider";
import { worlds, route } from "../lib/catalog";
import { Exhibition, Hero } from "./gallery";
import Link from "next/link";
export default function Home() {
  const w = worlds[0],
    featured = w.items.find((x) => x.id === w.trail[0])!;
  return (
    <>
      <Slider
        slides={worlds.map((w) => (
          <Hero key={w.id} w={w} home />
        ))}
      />
      <section className="wrap" id="exhibitions">
        <div className="sectionTitle">
          <h2>All exhibitions</h2>
          <small>03 fictional worlds · AI illustrations</small>
        </div>
        <div className="grid3">
          {worlds.map((w) => (
            <Exhibition key={w.id} w={w} />
          ))}
        </div>
        <Link className="feature" href={route(w, featured)}>
          <Media asset={w.assets.find((a) => a.id === featured.id)!} />
          <div>
            <small>Featured object · {featured.accession}</small>
            <h2>{featured.title}</h2>
            <p>{featured.note}</p>
            <span>Examine object →</span>
          </div>
        </Link>
      </section>
    </>
  );
}

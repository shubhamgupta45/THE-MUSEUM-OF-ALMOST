import { Save, Notice } from "./saves";
import type { World } from "../lib/schema";
import { route } from "../lib/catalog";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { Media } from "./media";
export function Exhibition({ w }: { w: World }) {
  return (
    <Link className="card" href={route(w)}>
      <div className="frame">
        <Media asset={w.assets[0]} />
        <span className="tag">
          {w.events[0].year} — {w.events[4].year}
        </span>
      </div>
      <h3>
        {w.title}
        <ArrowUpRight />
      </h3>
      <p>{w.premise}</p>
    </Link>
  );
}
export function Hero({ w, home = false }: { w: World; home?: boolean }) {
  return (
    <section className="hero">
      <Media hero asset={w.assets[0]} />
      <div className="copy">
        <small>
          <i />
          {home ? "Featured exhibition" : "Fictional exhibition"}
        </small>
        <h1>{w.title}</h1>
        <p>{w.premise}</p>
        <Link
          className="cta"
          href={
            home
              ? route(w)
              : route(
                  w,
                  w.items.find((x) => x.id === w.trail[0]),
                )
          }
        >
          {home ? "Enter exhibition" : "Start investigation"}{" "}
          <ArrowRight size={19} />
        </Link>
        {!home && (
          <>
            <Save id={w.id} />
            <Notice />
          </>
        )}
        <span className="disclosure">Fiction · AI-assisted text & imagery</span>
      </div>
    </section>
  );
}

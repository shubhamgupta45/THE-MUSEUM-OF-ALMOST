import { Personal } from "../create/studio";
import { Saved, Notice } from "../saves";
import { worlds } from "../../lib/catalog";
import { Exhibition } from "../gallery";
import Link from "next/link";
export default function Page() {
  return (
    <div className="wrap">
      <small>Fictional exhibitions · AI illustrations</small>
      <h1>Saved exhibitions</h1>
      <p>
        Saved on this browser only. Clearing site data removes your collection.
      </p>
      <Notice />
      <Personal />
      <Saved
        cards={worlds.map((w) => ({ id: w.id, card: <Exhibition w={w} /> }))}
      />
      <Link className="line" href="/#exhibitions">
        Explore exhibitions →
      </Link>
    </div>
  );
}

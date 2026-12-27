import Link from "next/link";
export default function Missing() {
  return (
    <div className="wrap">
      <small>404 · Fictional archive</small>
      <h1>Exhibit not found</h1>
      <Link href="/#exhibitions">Explore exhibitions →</Link>
    </div>
  );
}

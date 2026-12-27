"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap">
      <h2>This exhibit couldn’t load.</h2>
      <button onClick={reset}>Try again</button> ·{" "}
      <a href="/#exhibitions">Explore exhibitions</a>
    </div>
  );
}

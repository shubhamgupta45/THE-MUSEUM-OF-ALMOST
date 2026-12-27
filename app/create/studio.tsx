"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { archive } from "../../lib/archive";
import {
  brief,
  story,
  evidence,
  pictures,
  tones,
  type Creation,
} from "../../lib/creation";

async function request(data: object) {
  const r = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!r.headers.get("content-type")?.includes("application/json"))
    throw Error("The server did not respond. Please retry.");
  const result = await r.json();
  if (!r.ok) throw Error(result.error);
  return result;
}
export function Personal() {
  const [list, set] = useState<Creation[]>();
  const [error, fail] = useState(false);
  useEffect(() => {
    archive("list")
      .then(set)
      .catch(() => fail(true));
  }, []);
  return (
    <section className="personal">
      <h2>My realities</h2>
      {error && (
        <p role="alert">Cannot access this browser’s private archive.</p>
      )}
      {!list && !error && <p>Opening archive…</p>}
      {list?.length === 0 && <p>Your creations will appear here.</p>}
      <div className="grid3">
        {list?.map((c) => (
          <div key={c.id}>
            <Link href={"/create?id=" + c.id} className="card">
              {c.images[0] && (
                <div className="frame">
                  <img src={c.images[0]} alt={c.world.landscape} />
                </div>
              )}
              <h3>{c.world.title} ↗</h3>
              <p>{c.world.summary}</p>
            </Link>
            <button
              className="save"
              onClick={async () => {
                if (
                  confirm(
                    "Delete “" +
                      c.world.title +
                      "” and its images from this browser?",
                  )
                )
                  try {
                    await archive("remove", c);
                    set(list.filter((x) => x.id !== c.id));
                  } catch {
                    fail(true);
                  }
              }}
            >
              Delete reality
            </button>
          </div>
        ))}
      </div>
      <Link className="cta" href="/create">
        Create a reality <ArrowRight size={18} />
      </Link>
      <h2>Bookmarked exhibitions</h2>
    </section>
  );
}
export function Studio({ ready, local }: { ready: boolean; local: boolean }) {
  const id = useSearchParams().get("id");
  return <Workspace key={id || "new"} id={id} ready={ready} local={local} />;
}
function Workspace({
  id,
  ready,
  local,
}: {
  id: string | null;
  ready: boolean;
  local: boolean;
}) {
  const [current, set] = useState<Creation>();
  const [busy, status] = useState(id ? "Opening your reality…" : "");
  const [error, fail] = useState("");
  const [saved, mark] = useState(false);
  const [idea, write] = useState("");
  useEffect(() => {
    if (!id) return;
    archive("list")
      .then((list) => {
        const found = list.find((c) => c.id === id);
        if (!found) throw Error();
        set(found);
        mark(true);
      })
      .catch(() => fail("This reality is unavailable in this browser."))
      .finally(() => status(""));
  }, [id]);
  async function keep(c: Creation) {
    set(c);
    try {
      await archive("save", c);
      mark(true);
    } catch {
      mark(false);
    }
  }
  async function render(c: Creation) {
    fail("");
    try {
      const scenes = pictures(c.world);
      const pending = scenes
        .map((scene, i) => ({ scene, i }))
        .filter(({ i }) => !c.images[i]);
      if (pending.length === 0) return;
      if (local) {
        for (const { scene, i } of pending) {
          status(
            "Illustrating " +
              (i === 0 ? "the cover" : c.world.artifacts[i - 1].title) +
              " · " +
              (i + 1) +
              " of 4",
          );
          const { image } = await request(scene);
          if (!image?.startsWith("data:image/webp;base64,")) throw Error();
          c = { ...c, images: { ...c.images, [i]: image } };
          await keep(c);
        }
      } else {
        let done = 0;
        let latest = c;
        status(`Illustrating ${pending.length} scenes in parallel…`);
        const results = await Promise.allSettled(
          pending.map(async ({ scene, i }) => {
            const { image } = await request(scene);
            if (!image?.startsWith("data:image/webp;base64,")) throw Error();
            latest = { ...latest, images: { ...latest.images, [i]: image } };
            done++;
            status(`Illustrated ${done} of ${pending.length}…`);
            await keep(latest);
          }),
        );
        if (results.some((r) => r.status === "rejected")) throw Error();
      }
    } catch {
      fail(
        "Illustration paused. Your text is ready. Retry to generate only missing images.",
      );
    } finally {
      status("");
    }
  }
  const w = current?.world;
  return (
    <>
      <small>
        <i />
        Reality generator · AI fiction
      </small>
      {!ready && (
        <p className="notice">
          Generation is offline. Install the local models to enable creation.
          Saved worlds remain readable.
        </p>
      )}
      {!w && !id && (
        <div className="split">
          <div>
            <h1>What if history took another turn?</h1>
            <p>
              Give the museum one change. Discover the five events, three
              objects and two documents it leaves behind.
            </p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (busy) return;
                const parsed = brief.safeParse({
                  idea,
                  tone: new FormData(e.currentTarget).get("tone"),
                });
                if (!parsed.success) {
                  fail("Enter a premise of 12 to 600 characters.");
                  return;
                }
                fail("");
                status("Writing history and checking the evidence…");
                try {
                  const world = story.parse((await request(parsed.data)).world);
                  const c = { id: crypto.randomUUID(), world, images: {} };
                  await keep(c);
                  await render(c);
                } catch (e) {
                  fail(
                    e instanceof Error && e.name === "Error"
                      ? e.message
                      : "Could not create this reality. Please try again.",
                  );
                  status("");
                }
              }}
            >
              <label htmlFor="idea">Point of divergence</label>
              <textarea
                id="idea"
                required
                minLength={12}
                maxLength={600}
                rows={4}
                value={idea}
                onChange={(e) => write(e.target.value)}
                placeholder="What if cities could migrate with the seasons?"
              />
              <label htmlFor="tone">Atmosphere</label>
              <select id="tone" name="tone">
                {tones.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <button className="cta" disabled={!ready || !!busy}>
                <Sparkles size={17} />
                Create reality
              </button>
              <p className="fine">
                {local
                  ? "Qwen and Stable Diffusion run on this Mac. Allow several minutes for writing, review and four illustrations."
                  : "Sent to OpenAI for writing, review and four illustrations."}{" "}
                Avoid personal information. Your exhibition saves automatically
                in this browser. Keep this page open while creating.
              </p>
            </form>
          </div>
          <aside className="inspiration">
            <small>Starting points · AI illustration</small>
            {[
              "What if oceans floated above the mountains?",
              "What if trees kept the memories of every city?",
              "What if the first telescope could see tomorrow?",
            ].map((s) => (
              <button key={s} onClick={() => write(s)}>
                {s} ↗
              </button>
            ))}
          </aside>
        </div>
      )}
      <div role="status" aria-live="polite">
        {busy && <p className="notice">{busy}</p>}
        {error && (
          <p role="alert" className="notice">
            {error}
          </p>
        )}
      </div>
      {id && !w && !busy && <Link href="/saved">Return to Saved →</Link>}
      {current && w && (
        <>
          <div className="line">
            {saved ? (
              <Link href="/saved">✓ Saved on this browser →</Link>
            ) : (
              <>
                <p>Not saved. Check browser storage before leaving.</p>
                <button
                  className="save"
                  onClick={() => keep(current)}
                  disabled={!!busy}
                >
                  Retry save
                </button>
              </>
            )}
            {!busy && ready && Object.keys(current.images).length < 4 && (
              <button className="save" onClick={() => render(current)}>
                Resume illustrations
              </button>
            )}
            {!busy && (
              <Link
                href="/create"
                onClick={() => {
                  set(undefined);
                  mark(false);
                  fail("");
                }}
              >
                Create another →
              </Link>
            )}
          </div>
          <h1>{w.title}</h1>
          <p>{w.summary}</p>
          {current.images[0] && (
            <img
              className="panorama"
              src={current.images[0]}
              alt={w.landscape}
            />
          )}
          <h2>Point of divergence</h2>
          <p>{w.divergence}</p>
          <ol>
            {w.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ol>
          <h2>Historical timeline</h2>
          {w.events.map((event, i) => {
            const record = evidence(w, i);
            return (
              <article key={event.year}>
                <strong>{event.year}</strong>
                <div>
                  <h3>{event.title}</h3>
                  <p>
                    {event.history} {event.consequence}
                  </p>
                  <details>
                    <summary>
                      {i % 2 ? "Document" : "Artifact"} · {record.title}
                    </summary>
                    <small>
                      AI fiction · {record.creator} · {event.year}
                    </small>
                    {"transcript" in record ? (
                      <section className="paper">{record.transcript}</section>
                    ) : (
                      <>
                        {current.images[1 + i / 2] && (
                          <img
                            width={480}
                            src={current.images[1 + i / 2]}
                            alt={record.appearance}
                          />
                        )}
                        <p>
                          {record.material} · {record.appearance}
                        </p>
                      </>
                    )}
                    <h3>Curator’s note</h3>
                    <p>{record.note}</p>
                  </details>
                </div>
              </article>
            );
          })}
        </>
      )}
    </>
  );
}

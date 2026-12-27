"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
const key = "almost.saved.v1";
const Context = createContext<{
  ids: string[] | null;
  blocked: boolean;
  toggle: (id: string) => void;
}>({ ids: null, blocked: false, toggle: () => {} });
export function Provider({
  children,
  valid,
}: {
  children: React.ReactNode;
  valid: string[];
}) {
  const [ids, set] = useState<string[] | null>(null),
    [blocked, fail] = useState(false);
  useEffect(() => {
    const read = () => {
      try {
        const data: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
        if (!Array.isArray(data) || !data.every((x) => typeof x === "string"))
          throw Error();
        set(valid.filter((v) => data.includes(v)));
      } catch {
        fail(true);
        set([]);
      }
    };
    read();
    const sync = (e: StorageEvent) => {
      if (e.key === key || !e.key) read();
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [valid]);
  function toggle(id: string) {
    if (!ids) return;
    const next = ids.includes(id) ? ids.filter((k) => k !== id) : [...ids, id];
    set(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      fail(false);
    } catch {
      fail(true);
    }
  }
  return (
    <Context.Provider value={{ ids, blocked, toggle }}>
      {children}
    </Context.Provider>
  );
}
export function Save({ id, remove = false }: { id: string; remove?: boolean }) {
  const { ids, toggle } = useContext(Context),
    active = ids?.includes(id);
  return (
    <button
      className="save"
      disabled={!ids}
      aria-pressed={!!active}
      onClick={() => toggle(id)}
    >
      {active ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
      <span aria-live="polite">
        {remove ? "Remove" : active ? "Saved" : "Save exhibition"}
      </span>
    </button>
  );
}
export function Notice() {
  return useContext(Context).blocked ? (
    <p role="status">
      Browser storage unavailable or invalid. Saves may last only until reload.
    </p>
  ) : null;
}
export function Saved({
  cards,
}: {
  cards: { id: string; card: React.ReactNode }[];
}) {
  const { ids } = useContext(Context);
  if (!ids) return <p>Checking saved exhibitions…</p>;
  return ids.length ? (
    <div className="grid3">
      {cards
        .filter((x) => ids.includes(x.id))
        .map((x) => (
          <div key={x.id}>
            {x.card}
            <Save id={x.id} remove />
          </div>
        ))}
    </div>
  ) : (
    <p>No saved exhibitions yet.</p>
  );
}

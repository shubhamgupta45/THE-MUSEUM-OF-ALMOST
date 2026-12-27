import type { Creation } from "./creation";
export function archive(action: "list" | "save" | "remove", value?: Creation) {
  return new Promise<Creation[]>((resolve, reject) => {
    const open = indexedDB.open("almost-private", 1);
    open.onupgradeneeded = () =>
      open.result.createObjectStore("worlds", { keyPath: "id" });
    open.onerror = open.onblocked = () => reject(Error("Storage unavailable"));
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction(
        "worlds",
        action === "list" ? "readonly" : "readwrite",
      );
      const store = tx.objectStore("worlds");
      if (action === "save") store.put(value);
      if (action === "remove") store.delete(value!.id);
      const list = action === "list" ? store.getAll() : null;
      tx.oncomplete = () => resolve(list?.result ?? []);
      tx.onabort = () => reject(Error("Storage failed"));
      db.close();
    };
  });
}

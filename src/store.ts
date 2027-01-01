export function database() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open("lockmarks", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("state");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
export async function read<T>(key: string) {
  const db = await database();
  return new Promise<T | undefined>((resolve, reject) => {
    const r = db.transaction("state").objectStore("state").get(key);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    db.close();
  });
}
export async function commit(
  key: string,
  previous: unknown,
  next: unknown,
  guard = () => {},
) {
  const db = await database();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction("state", "readwrite", { durability: "strict" });
    const store = tx.objectStore("state"),
      r = store.get(key);
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error || Error("Write cancelled."));
    r.onsuccess = () => {
      try {
        guard();
        if (JSON.stringify(previous) !== JSON.stringify(r.result))
          throw Error("Changed in another window. Reopen and try again.");
        if (next === undefined) store.delete(key);
        else store.put(next, key);
      } catch (e) {
        tx.abort();
        reject(e);
      }
    };
    db.close();
  });
}
export const serial = <T>(fn: () => Promise<T>) =>
  navigator.locks.request("lockmarks-write", fn);

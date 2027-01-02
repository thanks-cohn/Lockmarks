import { encode, random } from "./password.ts";
import type { Entry } from "./model.ts";
const utf = new TextEncoder();
export const defaultLimit = 100_000_000;
export function budget(text: string, unit: string) {
  const decimals = unit === "MB" ? 6 : unit === "GB" ? 9 : 0;
  if (!decimals || !/^\d+(\.\d+)?$/.test(text))
    throw Error("Enter a positive decimal amount.");
  const [whole, part = ""] = text.split(".");
  const n = Number(whole + part.padEnd(decimals, "0").slice(0, decimals));
  if (!Number.isSafeInteger(n) || n <= 0 || /[1-9]/.test(part.slice(decimals)))
    throw Error(
      "Enter a positive whole number of bytes within the safe numeric range.",
    );
  return n;
}
export const format = (n: number) =>
  n >= 1e9 ? n / 1e9 + " GB" : n / 1e6 + " MB";
export async function cacheKeys(vault: CryptoKey) {
  const raw = await crypto.subtle.exportKey("raw", vault);
  try {
    const seed = await crypto.subtle.importKey("raw", raw, "HKDF", false, [
      "deriveKey",
    ]);
    const params = (label: string) => ({
      name: "HKDF",
      hash: "SHA-256",
      salt: utf.encode("LockMarks local cache v1"),
      info: utf.encode(label),
    });
    const cipher = await crypto.subtle.deriveKey(
      params("image encryption"),
      seed,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
    const index = await crypto.subtle.deriveKey(
      params("image index"),
      seed,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    return { cipher, index };
  } finally {
    new Uint8Array(raw).fill(0);
  }
}
export type Protection = Awaited<ReturnType<typeof cacheKeys>> | undefined;
export type LayerIndex = 0 | 1;
export const digest = async (s: string, k?: Protection) =>
  encode(
    new Uint8Array(
      await (k
        ? crypto.subtle.sign("HMAC", k.index, utf.encode(s))
        : crypto.subtle.digest("SHA-256", utf.encode(s))),
    ),
  );
export const imageID = (p: Pick<Entry, "id" | "url">, k: Protection) =>
  digest(JSON.stringify([k ? 1 : 0, p.id, p.url]), k);
async function protect(bytes: Uint8Array, id: string, k: Protection) {
  if (!k) return new Uint8Array(bytes);
  const iv = random(12),
    data = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv, additionalData: utf.encode(id) },
      k.cipher,
      new Uint8Array(bytes),
    );
  const result = new Uint8Array(data.byteLength + 12);
  result.set(iv);
  result.set(new Uint8Array(data), 12);
  return result;
}
async function reveal(bytes: Uint8Array, id: string, k: Protection) {
  if (!k) return bytes;
  return new Uint8Array(
    await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: bytes.slice(0, 12),
        additionalData: utf.encode(id),
      },
      k.cipher,
      bytes.slice(12),
    ),
  );
}
type Row = {
  kind?: "embedded" | "icon" | "full";
  id: string;
  l: LayerIndex;
  size: number;
  rank: number;
};
type Rule = {
  batch?: Uint8Array;
  hosts?: Uint8Array;
  review?: Uint8Array;
  broad?: boolean;
  auto?: boolean;
  revision: string;
  scope?: Uint8Array;
  grants: string[];
};
type State = { limit: number; clock: number; rows: Row[]; rules: Rule[] };
const empty = (): State => ({
  limit: defaultLimit,
  clock: 0,
  rows: [],
  rules: [
    { revision: "", grants: [] },
    { revision: "", grants: [] },
  ],
});
function db() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open("lockmarks-thumbnails", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("images");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
// The entire directory and all touched blobs commit together. No awaited crypto in the transaction.
async function transaction<T>(
  fn: (state: State, store: IDBObjectStore) => T,
  write = true,
) {
  const conn = await db();
  return new Promise<T>((resolve, reject) => {
    const tx = conn.transaction("images", write ? "readwrite" : "readonly"),
      store = tx.objectStore("images"),
      r = store.get("directory");
    let result: T;
    tx.oncomplete = () => resolve(result);
    tx.onabort = () => reject(tx.error || Error("Cache unavailable."));
    r.onsuccess = () => {
      try {
        const state: State = r.result ?? empty();
        result = fn(state, store);
        if (write) store.put(state, "directory");
      } catch (err) {
        tx.abort();
        reject(err);
      }
    };
    conn.close();
  });
}
function discard(s: State, db: IDBObjectStore, remove: (r: Row) => boolean) {
  s.rows = s.rows.filter((r) => {
    if (!remove(r)) return true;
    db.delete(r.id);
    return false;
  });
}
const sum = (rows: Row[]) => rows.reduce((n, r) => n + r.size, 0);
function trim(s: State, db: IDBObjectStore, cap: number) {
  let used = sum(s.rows);
  if (used <= cap) return;
  s.rows.sort((a, b) => a.rank - b.rank);
  discard(s, db, (r) => {
    if (used <= cap) return false;
    used -= r.size;
    return true;
  });
}
export const usage = () =>
  transaction(
    (s) => ({
      limit: s.limit,
      total: sum(s.rows),
      ordinary: sum(s.rows.filter((r) => !r.l)),
    }),
    false,
  );
export async function setLimit(n: number) {
  if (!Number.isSafeInteger(n) || n < 1) throw Error("Invalid size.");
  await transaction((s, db) => {
    s.limit = n;
    trim(s, db, n);
  });
}
export async function rule(k: Protection) {
  const r = await transaction((s) => s.rules[k ? 1 : 0], false);
  const origins: string[] = r.scope
    ? JSON.parse(new TextDecoder().decode(await reveal(r.scope, "scope", k)))
    : [];
  const hosts: string[] = r.hosts
    ? JSON.parse(new TextDecoder().decode(await reveal(r.hosts, "hosts", k)))
    : [];
  const tokens = await grantTokens(hosts);
  // Removed Chrome permissions must not revive when another layer regains access.
  const grants = await Promise.all(origins.map((o) => digest("grant " + o)));
  return {
    hosts: hosts.filter((_, i) => r.grants.includes(tokens[i])),
    broad: r.broad,
    auto: r.auto === true,
    revision: r.revision,
    origins: origins.filter((_, i) => r.grants.includes(grants[i])),
  };
}
export async function revoke(origins: string[]) {
  const removed = await Promise.all(origins.map((o) => digest("grant " + o)));
  return transaction((s) => {
    for (const rule of s.rules) {
      const kept = rule.grants.filter((g) => !removed.includes(g));
      if (kept.length !== rule.grants.length || rule.broad) {
        if (rule.broad) rule.broad = false;
        rule.grants = kept;
        rule.revision = crypto.randomUUID();
      }
    }
  });
}
export const grantTokens = (origins: string[]) =>
  Promise.all(origins.map((o) => digest("grant " + o)));
export async function consent(
  k: Protection,
  origins: string[],
  guard: () => void,
  auto = false,
  hosts: string[] = [],
  expected?: string,
) {
  const l = k ? 1 : 0;
  const scope = origins.length
    ? await protect(utf.encode(JSON.stringify(origins)), "scope", k)
    : undefined;
  const grants = await grantTokens([...new Set([...origins, ...hosts])]);
  const payload = hosts.length
    ? await protect(utf.encode(JSON.stringify(hosts)), "hosts", k)
    : undefined;
  return transaction((s, db) => {
    guard();
    const prior = s.rules[l];
    if (expected !== undefined && prior.revision !== expected)
      throw Error("Consent changed");
    s.rules[l] = {
      hosts: payload,
      review: prior.review,
      auto,
      scope,
      revision: crypto.randomUUID(),
      grants,
    };
    if (!scope || prior.grants.some((g) => !grants.includes(g)))
      discard(s, db, (r) => r.l === l && r.kind !== "embedded");
    return prior.grants.filter(
      (g) => !s.rules.some((r) => r.grants.includes(g)),
    );
  });
}
export const clearLayer = (l: LayerIndex, disable = false, guard = () => {}) =>
  transaction((s, db) => {
    guard();
    discard(s, db, (r) => r.l === l);
    const r = s.rules[l];
    s.rules[l] = disable
      ? { grants: [], revision: crypto.randomUUID() }
      : {
          ...r,
          broad: r.broad === undefined ? undefined : false,
          auto: false,
          batch: undefined,
          review: undefined,
          revision: crypto.randomUUID(),
        };
    return disable
      ? r.grants.filter((g) => !s.rules.some((rule) => rule.grants.includes(g)))
      : [];
  });
export async function releaseGrants(unused: string[]) {
  if (!unused.length || !globalThis.chrome?.permissions) return;
  const { origins = [] } = await chrome.permissions.getAll();
  for (const pattern of origins) {
    const token = await digest("grant " + pattern);
    if (
      unused.includes(token) &&
      !(await transaction(
        (s) => s.rules.some((r) => r.grants.includes(token)),
        false,
      ))
    )
      await chrome.permissions.remove({ origins: [pattern] });
  }
}
export async function clearReplaced() {
  const grants = await clearLayer(1, true);
  await releaseGrants(grants);
}
export const reconcile = (l: LayerIndex, ids: Set<string>, guard: () => void) =>
  transaction((s, db) => {
    guard();
    discard(s, db, (r) => r.l === l && !ids.has(r.id));
  });
export async function cached(
  id: string,
  k: Protection,
  guard: () => void,
  touch = true,
) {
  const l = k ? 1 : 0;
  const req = await transaction((s, db) => {
    guard();
    const row = s.rows.find((r) => r.id === id && r.l === l);
    if (
      !row ||
      (!s.rules[l].scope &&
        s.rules[l].broad === undefined &&
        row.kind !== "embedded")
    )
      return;
    if (touch) row.rank = ++s.clock;
    return { data: db.get(id), kind: row.kind };
  }, touch);
  if (!req?.data.result) return;
  guard();
  const bytes = await reveal(req.data.result, id, k);
  guard();
  return {
    kind: req.kind ?? "full",
    date: new DataView(bytes.buffer, bytes.byteOffset).getFloat64(0),
    blob: new Blob([new Uint8Array(bytes.slice(8))], { type: "image/webp" }),
  };
}
export async function storeImage(
  id: string,
  k: Protection,
  blob: Blob,
  revision: string,
  guard: () => void,
  kind: "embedded" | "icon" | "full" = "full",
) {
  const raw = new Uint8Array(8 + blob.size);
  new DataView(raw.buffer).setFloat64(0, Date.now());
  raw.set(new Uint8Array(await blob.arrayBuffer()), 8);
  const data = await protect(raw, id, k),
    l = k ? 1 : 0;
  const save = () =>
    transaction((s, db) => {
      guard();
      if (
        (kind !== "embedded" && !s.rules[l].scope && !s.rules[l].broad) ||
        (kind !== "full" &&
          s.rows.some(
            (r) =>
              r.id === id &&
              (!r.kind || r.kind === "full" || r.kind === "embedded"),
          )) ||
        s.rules[l].revision !== revision ||
        data.length > s.limit
      )
        return false;
      discard(s, db, (r) => r.id === id);
      trim(s, db, s.limit - data.length);
      db.put(data, id);
      s.rows.push({ kind, id, l, size: data.length, rank: ++s.clock });
      return true;
    });
  try {
    return await save();
  } catch (e) {
    if ((e as Error).name !== "QuotaExceededError") throw e;
    await transaction((s, db) => {
      guard();
      trim(s, db, Math.max(0, sum(s.rows) - data.length));
    });
    return save();
  }
}

// A checkpoint holds opaque image identities only. Restart is always explicit.
export async function checkpoint(
  k: Protection,
  revision: string,
  ids: string[],
  guard: () => void,
) {
  const batch = ids.length
    ? await protect(utf.encode(JSON.stringify(ids)), "batch", k)
    : undefined;
  return transaction((s) => {
    guard();
    const r = s.rules[k ? 1 : 0];
    if (r.revision !== revision) throw Error("Consent changed");
    r.batch = batch;
  });
}
export async function interrupted(k: Protection) {
  const bytes = await transaction((s) => s.rules[k ? 1 : 0].batch, false);
  if (!bytes) return new Set<string>();
  const values: unknown = JSON.parse(
    new TextDecoder().decode(await reveal(bytes, "batch", k)),
  );
  if (!Array.isArray(values) || values.some((id) => typeof id !== "string"))
    throw Error("Invalid checkpoint");
  return new Set<string>(values);
}
export async function saveReview(
  k: Protection,
  revision: string,
  pending: Map<string, Set<string>>,
  guard: () => void,
) {
  const entries = [...pending].map(([host, ids]) => [host, [...ids]]);
  const review = entries.length
    ? await protect(utf.encode(JSON.stringify(entries)), "review", k)
    : undefined;
  return transaction((s) => {
    guard();
    const rule = s.rules[k ? 1 : 0];
    if (rule.revision !== revision) throw Error("Consent changed");
    rule.review = review;
  });
}
export async function loadReview(k: Protection) {
  const bytes = await transaction((s) => s.rules[k ? 1 : 0].review, false);
  if (!bytes) return new Map<string, Set<string>>();
  const entries: [string, string[]][] = JSON.parse(
    new TextDecoder().decode(await reveal(bytes, "review", k)),
  );
  return new Map(entries.map(([host, ids]) => [host, new Set(ids)]));
}
export function stopBatch(l: LayerIndex, forget: boolean, guard: () => void) {
  return transaction((s) => {
    guard();
    const r = s.rules[l];
    r.revision = crypto.randomUUID();
    if (forget) {
      delete r.batch;
      delete r.review;
    }
  });
}

// Never return inventory across layers. The caller intersects with its projection.
export function directory(l: LayerIndex) {
  return transaction(
    (s) =>
      new Map(
        s.rows
          .filter((row) => row.l === l)
          .map((row) => [row.id, row.kind ?? "full"]),
      ),
    false,
  );
}

// Preserve the cache and manual scope across opt-out. Rotate the revision
// so requests started by another document cannot commit after cancellation.
export function automatic(l: LayerIndex, enabled: boolean, guard: () => void) {
  return transaction((s) => {
    guard();
    const rule = s.rules[l];
    rule.auto = false;
    rule.broad = enabled;
    rule.revision = crypto.randomUUID();
  });
}

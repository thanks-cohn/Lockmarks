import { safe, type Link } from "./native.ts";
export type Stamp = { id: string; date: number };
export type Tag = Stamp & { name: string };
export type Entry = Stamp & {
  title: string;
  url: string;
  path: string;
  segments?: string[];
  tags: string[];
};
export type Draft = Omit<Entry, "id">;
export type Journal = {
  id: string;
  target: string;
  source: Link;
  reverse: boolean;
  stage: "prepared" | "created" | "tagged";
};
export type Layer = {
  items: Entry[];
  tags: Tag[];
  slots: string[];
  tagSlots: string[];
  pending: Journal[];
};
export const blank = (): Layer => ({
  items: [],
  tags: [],
  slots: [],
  tagSlots: [],
  pending: [],
});
export const norm = (s: string) =>
  s.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();
export const split = (s: string) => [
  ...new Set(s.split(",").map(norm).filter(Boolean)),
];
const order = (a: Stamp, b: Stamp) =>
  a.date - b.date || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const ids = (r: { id: string }[]) => r.map((x) => x.id);
const check = (ok: unknown) => {
  if (!ok) throw Error("Invalid bookmark data.");
};
function refs(a: string[], set: Set<string>, max = Infinity) {
  check(
    Array.isArray(a) &&
      a.length <= max &&
      a.length === new Set(a).size &&
      a.every((id) => set.has(id)),
  );
}
function stamps(a: Stamp[]) {
  check(Array.isArray(a));
  for (const r of a) {
    check(typeof r.id === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(r.id));
    if (r.date === undefined) r.date = 8640000000000000;
    check(
      Number.isSafeInteger(r.date) && r.date >= 0 && r.date <= 8640000000000000,
    );
  }
  const set = new Set(ids(a));
  check(set.size === a.length);
  return set;
}
function priority(l: Layer, privateLayer: boolean) {
  const visible = new Set(
    l.items
      .filter((r) => !privateLayer || l.slots.includes(r.id))
      .flatMap((r) => r.tags),
  );
  return (a: Tag, b: Tag) =>
    Number(visible.has(b.id)) - Number(visible.has(a.id)) || order(a, b);
}
export function parse(l: Layer) {
  const records = stamps(l.items),
    tags = stamps(l.tags);
  for (const r of l.items) {
    check(
      typeof r.title === "string" &&
        typeof r.path === "string" &&
        typeof r.url === "string",
    );
    if (r.segments !== undefined)
      check(
        Array.isArray(r.segments) &&
          r.segments.every((s) => typeof s === "string") &&
          r.segments.join(" / ") === r.path,
      );
    safe(r.url);
    refs(r.tags, tags);
  }
  for (const t of l.tags)
    check(t.name && norm(t.name) === t.name && !t.name.includes(","));
  check(new Set(l.tags.map((t) => t.name)).size === l.tags.length);
  if (l.slots === undefined)
    l.slots = ids([...l.items].sort(order)).slice(0, 10);
  if (l.tagSlots === undefined)
    l.tagSlots = ids([...l.tags].sort(priority(l, true))).slice(0, 10);
  refs(l.slots, records, 10);
  refs(l.tagSlots, tags, 10);
  if (l.pending === undefined) l.pending = [];
  check(
    Array.isArray(l.pending) &&
      new Set(ids(l.pending)).size === l.pending.length,
  );
  for (const j of l.pending) {
    check(
      typeof j.id === "string" &&
        records.has(j.target) &&
        typeof j.reverse === "boolean" &&
        ["prepared", "created", "tagged"].includes(j.stage),
    );
    const s = j.source;
    check(
      [s.id, s.title, s.url, s.parent, s.path].every(
        (x) => typeof x === "string",
      ) &&
        Number.isSafeInteger(s.date) &&
        Number.isSafeInteger(s.index) &&
        s.readonly === false,
    );
    safe(s.url);
  }
  check(new Set(l.pending.map((j) => j.target)).size === l.pending.length);
  return l;
}
export function project(l: Layer, priv: boolean, plus: boolean) {
  const names = new Map(
    l.tags
      .filter((t) => plus || l.tagSlots.includes(t.id))
      .map((t) => [t.id, t.name]),
  );
  return l.items
    .filter((r) => !priv || plus || l.slots.includes(r.id))
    .map((r) => ({
      ...r,
      tags: r.tags.filter((id) => names.has(id)).map((id) => names.get(id)!),
    }));
}
export function eligible(l: Layer, id: string, priv: boolean, plus: boolean) {
  const r = l.items.find((r) => r.id === id);
  if (!r || (priv && !plus && !l.slots.includes(id)))
    throw Error("Record unavailable.");
  if (l.pending.some((j) => j.target === id))
    throw Error("Resolve pending transfer first.");
  return r;
}
export function prune(l: Layer) {
  const used = new Set(l.items.flatMap((r) => r.tags));
  l.tags = l.tags.filter((t) => used.has(t.id));
  l.tagSlots = l.tagSlots.filter((id) => used.has(id));
  const existing = new Set(ids(l.items));
  l.slots = l.slots.filter((id) => existing.has(id));
}
export function remove(l: Layer, id: string, priv: boolean, plus: boolean) {
  eligible(l, id, priv, plus);
  l.items = l.items.filter((r) => r.id !== id);
  prune(l);
}
export function rename(l: Layer, from: string, to: string, plus: boolean) {
  const t = l.tags.find(
    (t) => t.name === norm(from) && (plus || l.tagSlots.includes(t.id)),
  );
  if (
    !t ||
    !norm(to) ||
    norm(to).includes(",") ||
    l.tags.some((x) => x.name === norm(to))
  )
    throw Error("Choose an available tag name.");
  t.name = norm(to);
}
// Mutate a disposable transaction copy. Persist only after the entire batch passes.
export function apply(
  l: Layer,
  drafts: Draft[],
  priv: boolean,
  plus: boolean,
  edit?: string,
  nativeIds?: string[],
) {
  if (edit && drafts.length !== 1) throw Error("Edit one record.");
  if (priv && !plus && !edit && l.slots.length + drafts.length > 10)
    throw Error("Free allows ten private bookmarks. Nothing saved.");
  const tags = new Map(l.tags.map((t) => [t.name, t])),
    fresh = new Set<string>();
  const created = drafts.map((d, i) => {
    const old = edit ? eligible(l, edit, priv, plus) : undefined;
    const keep =
      old?.tags.filter((id) => !plus && !l.tagSlots.includes(id)) ?? [];
    const names = [...new Set(d.tags.map(norm).filter(Boolean))];
    const attached = names.map((name) => {
      check(!name.includes(","));
      let t = tags.get(name);
      if (!t) {
        t = { name, date: edit ? Date.now() : d.date, id: crypto.randomUUID() };
        tags.set(name, t);
        fresh.add(t.id);
        l.tags.push(t);
      } else if (fresh.has(t.id)) t.date = Math.min(t.date, d.date);
      else if (!plus && !l.tagSlots.includes(t.id))
        throw Error("Tag unavailable on Free.");
      return t.id;
    });
    const r: Entry = {
      id: old?.id ?? nativeIds?.[i] ?? crypto.randomUUID(),
      title: d.title,
      url: safe(d.url),
      path: d.path,
      segments: d.segments ?? (old?.path === d.path ? old.segments : undefined),
      date: old?.date ?? d.date,
      tags: [...keep, ...attached],
    };
    if (old) Object.assign(old, r);
    else l.items.push(r);
    return r;
  });
  if (priv && !edit)
    l.slots.push(
      ...ids([...created].sort(order)).slice(0, 10 - l.slots.length),
    );
  prune(l);
  if (!plus && l.tagSlots.length + fresh.size > 10)
    throw Error("Free allows ten distinct tags per layer. Nothing saved.");
  l.tagSlots.push(
    ...ids(l.tags.filter((t) => fresh.has(t.id)).sort(priority(l, priv))).slice(
      0,
      10 - l.tagSlots.length,
    ),
  );
  return created;
}

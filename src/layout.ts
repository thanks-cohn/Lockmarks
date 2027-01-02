import { saved } from "./calendar.ts";
import {
  forceSimulation,
  forceManyBody,
  forceCollide,
  forceX,
  forceY,
  type SimulationNodeDatum,
} from "d3-force";
import { hostname, queryFor } from "./search.ts";
import { type Entry } from "./model.ts";
export type Point = Entry & {
  private: boolean;
  index: number;
  folderIds?: string[];
  parent?: string;
};
export const key = (r: Point) => (r.private ? "private:" : "chrome:") + r.id;
export const host = hostname;
export const title = (p: Point) => p.title.trim() || host(p);
export const filter = (p: Point, q: string) => queryFor(q, false).matches(p);
const natural = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: "base",
});
export function initial(s: string) {
  const c = Array.from(s.trim())[0] || "#";
  if (/\p{N}/u.test(c)) return "0–9";
  if (!/\p{L}/u.test(c)) return "#";
  return (
    /\p{Script=Latin}/u.test(c) ? c.normalize("NFD").replace(/\p{M}/gu, "") : c
  ).toLocaleUpperCase();
}
export function alphabet(points: Point[]) {
  const groups = new Map<string, Point[]>();
  for (const p of points) {
    const letter = initial(title(p));
    if (!groups.has(letter)) groups.set(letter, []);
    groups.get(letter)!.push(p);
  }
  for (const rows of groups.values())
    rows.sort(
      (a, b) =>
        natural.compare(title(a), title(b)) || key(a).localeCompare(key(b)),
    );
  return [...groups].sort(([a], [b]) => natural.compare(a, b));
}
export type XY = { x: number; y: number };
export type Hub = SimulationNodeDatum &
  XY & {
    id: string;
    name: string;
    private: boolean;
    r: number;
    core: number;
    members: Point[];
    ancestors?: { id: string; name: string }[];
    color: string;
  };
export type Leaf = XY & { point: Point; home: Hub; links: Hub[] };
export function hash(id: string) {
  let value = 0;
  for (const c of id) value = (Math.imul(value, 31) + c.charCodeAt(0)) >>> 0;
  return value;
}
const colors = [
  "#357ca7",
  "#359377",
  "#bc8429",
  "#71859a",
  "#5685be",
  "#619683",
];
export function ancestry(p: Point) {
  const parts = p.segments ?? (p.path ? [p.path] : []);
  const ids = p.folderIds;
  if (!parts.length)
    return [
      {
        id: p.parent ? "unknown" : "unfiled",
        name: p.parent ? "Unknown folder" : "Unfiled",
      },
    ];
  if (
    ids &&
    (ids.length !== parts.length ||
      ids.at(-1) !== p.parent ||
      new Set(ids).size !== ids.length)
  )
    return [{ id: "unknown", name: "Unknown folder" }];
  return parts.map((name, i) => ({
    name,
    id: JSON.stringify([p.private, ids?.[i] ?? parts.slice(0, i + 1)]),
  }));
}
export function membership(points: Point[], mode: string, day: boolean) {
  const groups = new Map<string, Hub>(),
    leaves: Leaf[] = [];
  for (const p of [...points].sort((a, b) => key(a).localeCompare(key(b)))) {
    const ancestors = mode === "Folder" ? ancestry(p) : undefined;
    const names = ancestors
      ? [ancestors.map((a) => a.name).join(" / ")]
      : mode === "Website"
        ? [host(p)]
        : mode === "History"
          ? [saved(p.date, day ? "day" : "month")]
          : p.tags.length
            ? [...new Set(p.tags)].sort()
            : ["Untagged"];
    const links = names.map((name) => {
      const id = JSON.stringify([
        p.private,
        mode,
        ancestors?.at(-1)?.id ?? name,
      ]);
      if (!groups.has(id))
        groups.set(id, {
          id,
          name,
          ancestors,
          private: p.private,
          x: 0,
          y: 0,
          core: 0,
          r: 0,
          members: [],
          color: p.private ? "#ca433b" : colors[hash(name) % colors.length],
        });
      const hub = groups.get(id)!;
      hub.members.push(p);
      return hub;
    });
    leaves.push({ point: p, home: links[0], links, x: 0, y: 0 });
  }
  const hubs = [...groups.values()].sort(
    (a, b) =>
      Number(a.private) - Number(b.private) ||
      (mode === "History"
        ? a.name.localeCompare(b.name)
        : b.members.length - a.members.length || hash(a.id) - hash(b.id)),
  );
  if (mode === "Folder") {
    const counts = new Map<string, number>();
    for (const h of hubs) counts.set(h.name, (counts.get(h.name) ?? 0) + 1);
    const number = new Map<string, number>();
    for (const h of hubs)
      if (counts.get(h.name)! > 1) {
        const n = (number.get(h.name) ?? 0) + 1;
        number.set(h.name, n);
        h.name += " · " + n;
      }
    const order = new Map(points.map((p, i) => [key(p), i]));
    leaves.sort((a, b) => order.get(key(a.point))! - order.get(key(b.point))!);
    const first = new Map<Hub, number>();
    leaves.forEach((l, i) => {
      if (!first.has(l.home)) first.set(l.home, i);
    });
    hubs.sort((a, b) => first.get(a)! - first.get(b)!);
  }
  return { hubs, leaves };
}
export function arrange(
  points: Point[],
  mode: string,
  day: boolean,
  aspect: number,
  prior = new Map<string, XY>(),
) {
  const { hubs, leaves } = membership(points, mode, day);
  let area = 0;
  for (const [i, h] of hubs.entries()) {
    const n = h.members.length;
    h.core = 8 + Math.min(32, Math.sqrt(n) * 3.4);
    h.r = h.core + 10 + Math.sqrt(n) * 7.2;
    const angle = i * 2.399963 + (hash(h.id) % 17) * 0.007,
      d = Math.sqrt(area) * 1.1;
    area += (h.r + 6) ** 2;
    const saved = prior.get(h.id);
    h.x = saved?.x ?? Math.cos(angle) * d * Math.sqrt(aspect);
    h.y = saved?.y ?? (Math.sin(angle) * d) / Math.sqrt(aspect);
    if (saved) {
      h.fx = h.x;
      h.fy = h.y;
    }
  }
  const counts = new Map<Hub, number>();
  for (const l of leaves) {
    const h = l.home,
      i = counts.get(h) ?? 0;
    counts.set(h, i + 1);
    const angle = i * 2.399963 + (hash(h.id) % 628) * 0.01;
    const d = Math.sqrt(
      (h.core + 5) ** 2 +
        (((h.r - 4) ** 2 - (h.core + 5) ** 2) * (i + 0.5)) / h.members.length,
    );
    l.x = Math.cos(angle) * d;
    l.y = Math.sin(angle) * d;
  }
  return { hubs, leaves };
}
export function physics(hubs: Hub[], aspect: number) {
  const sim = forceSimulation(hubs)
    .stop()
    .alphaDecay(0.105)
    .force("x", forceX<Hub>(0).strength(0.045 / aspect))
    .force("y", forceY<Hub>(0).strength(0.045 * aspect))
    .force(
      "repel",
      forceManyBody<Hub>().strength((h) => -h.r * 1.8),
    )
    .force("collision", forceCollide<Hub>((h) => h.r + 5).iterations(2));
  return sim;
}

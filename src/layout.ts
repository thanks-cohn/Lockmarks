import {
  forceSimulation,
  forceManyBody,
  forceCollide,
  forceX,
  forceY,
  type SimulationNodeDatum,
} from "d3-force";
import { norm, type Entry } from "./model.ts";
export type Point = Entry & { private: boolean; index: number };
export const key = (r: Point) => (r.private ? "private:" : "chrome:") + r.id;
export function host(p: Point) {
  try {
    return (
      new URL(p.url).hostname.toLowerCase().replace(/^www\./, "") || "Local"
    );
  } catch {
    return "Other";
  }
}
export const title = (p: Point) => p.title.trim() || host(p);
export const filter = (p: Point, q: string) =>
  q.startsWith("#")
    ? p.tags.some((t) => t.includes(norm(q.slice(1))))
    : norm([title(p), p.url, ...p.tags].join(" ")).includes(norm(q));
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
export function arrange(
  points: Point[],
  mode: string,
  day: boolean,
  aspect: number,
  prior = new Map<string, XY>(),
) {
  const groups = new Map<string, Hub>(),
    leaves: Leaf[] = [];
  for (const p of [...points].sort((a, b) => key(a).localeCompare(key(b)))) {
    const names =
      mode === "Website"
        ? [host(p)]
        : mode === "History"
          ? [new Date(p.date).toISOString().slice(0, day ? 10 : 7)]
          : p.tags.length
            ? [...new Set(p.tags)].sort()
            : ["Untagged"];
    const links = names.map((name) => {
      const id = JSON.stringify([p.private, mode, name]);
      if (!groups.has(id))
        groups.set(id, {
          id,
          name,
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

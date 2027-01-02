import {
  type Hub,
  type Leaf,
  type Point,
  key,
  host,
  ancestry,
  membership,
} from "./layout.ts";
import { known, saved } from "./calendar.ts";
export const layouts = [
  "Free Map",
  "Vertical Tree",
  "Horizontal Tree",
  "Hierarchical Radial",
  "Clustered",
  "Orbital",
  "Synapse",
  "Pulsar",
] as const;
export type Layout = (typeof layouts)[number];
export type Geometry = ReturnType<typeof membership>;
export type Options = {
  layout: Layout;
  mode: string;
  aspect: number;
  focus?: string;
  limit?: number;
  bin?: "day" | "week" | "month";
  now?: number;
};
export type Track = {
  x: number;
  y: number;
  rx: number;
  ry: number;
  label: string;
};
export type Chart = Geometry & {
  parents: Map<Hub, Hub>;
  tracks: Track[];
  reasons: Map<string, string>;
  total: number;
};
const tau = 2 * Math.PI;
const folder = (p: Point) => ancestry(p).at(-1)!.id;
function byHome(leaves: Leaf[]) {
  const rows = new Map<Hub, Leaf[]>();
  for (const leaf of leaves) {
    if (!rows.has(leaf.home)) rows.set(leaf.home, []);
    rows.get(leaf.home)!.push(leaf);
  }
  return rows;
}
// Index only the current authorized projection. Unknown folders never connect records.
export function neighbors(points: Point[], target: Point) {
  const index = new Map<string, Point[]>();
  function terms(p: Point) {
    const id = folder(p);
    return [
      ...new Set([
        ...p.tags.map((t) => "Tag · " + t),
        ...(host(p) ? ["Host · " + host(p)] : []),
        ...(["unfiled", "unknown"].includes(id) ? [] : ["Folder · " + id]),
      ]),
    ];
  }
  for (const p of points)
    for (const term of terms(p)) {
      if (!index.has(term)) index.set(term, []);
      index.get(term)!.push(p);
    }
  const result = new Map<Point, string[]>();
  for (const term of terms(target))
    for (const p of index.get(term) ?? []) {
      if (key(p) === key(target)) continue;
      if (!result.has(p)) result.set(p, []);
      result
        .get(p)!
        .push(term.startsWith("Folder · ") ? "Folder · " + p.path : term);
    }
  return [...result].sort(
    ([a, x], [b, y]) => y.length - x.length || key(a).localeCompare(key(b)),
  );
}
function tree(chart: Chart, options: Options) {
  const { hubs, leaves, parents } = chart,
    children = new Map<Hub, Hub[]>(),
    primary = byHome(leaves);
  const lookup = new Map(
    hubs.map((h) => [String(h.private) + (h.ancestors?.at(-1)?.id ?? h.id), h]),
  );
  const roots: Hub[] = [];
  for (const h of [...hubs]) {
    let prior: Hub | undefined;
    const path = h.ancestors ?? [{ id: h.id, name: h.name }];
    for (const [i, part] of path.entries()) {
      let node = lookup.get(String(h.private) + part.id);
      if (!node) {
        node = {
          ...h,
          id: JSON.stringify([h.private, "branch", part.id]),
          members: [],
          ancestors: path.slice(0, i + 1),
          name: part.name,
        };
        lookup.set(String(h.private) + part.id, node);
        hubs.push(node);
      }
      if (!children.has(node)) {
        children.set(node, []);
        if (prior) {
          children.get(prior)!.push(node);
          parents.set(node, prior);
        } else roots.push(node);
      }
      prior = node;
    }
  }
  const weight = new Map<Hub, number>();
  function count(h: Hub): number {
    const kids = children.get(h) ?? [];
    let size = primary.get(h)?.length ?? 0;
    for (const child of kids) {
      size += count(child);
      h.members.push(...child.members);
    }
    weight.set(h, Math.max(1, size));
    return weight.get(h)!;
  }
  const total = roots.reduce((a, h) => a + count(h), 0);
  const radial = options.layout === "Hierarchical Radial",
    horizontal = options.layout === "Horizontal Tree";
  const step = radial
    ? Math.max(110, Math.sqrt(total) * 12)
    : horizontal
      ? 242
      : 115;
  function position(rank: number, depth: number) {
    if (radial) {
      const angle = (tau * rank) / total - Math.PI / 2;
      return {
        x: Math.cos(angle) * step * depth,
        y: Math.sin(angle) * step * depth,
      };
    }
    return horizontal
      ? { x: depth * step, y: rank * 32 }
      : { x: rank * 36, y: depth * step };
  }
  function place(h: Hub, start: number, depth: number) {
    const width = weight.get(h)!;
    Object.assign(h, position(start + width / 2, depth), { core: 9, r: 16 });
    for (const child of children.get(h) ?? []) {
      place(child, start, depth + 1);
      start += weight.get(child)!;
    }
    for (const leaf of primary.get(h) ?? []) {
      const pos = position(start++ + 0.5, depth + 1);
      leaf.x = pos.x - h.x;
      leaf.y = pos.y - h.y;
    }
  }
  let cursor = 0;
  for (const root of roots) {
    place(root, cursor, 1);
    cursor += weight.get(root)!;
  }
}
export function ageBand(date: number, now = Date.now()) {
  if (!known(date)) return 3;
  const age = (now - date) / 86400000;
  return age <= 30 ? 0 : age <= 365 ? 1 : 2;
}
export function chartFor(model: Geometry, o: Options): Chart {
  const chart: Chart = {
    ...model,
    parents: new Map(),
    tracks: [],
    reasons: new Map(),
    total: 0,
  };
  const { layout, focus } = o;
  if (layout.includes("Tree") || layout === "Hierarchical Radial") {
    tree(chart, o);
    return chart;
  }
  if (layout === "Pulsar") {
    const lanes = new Map<string, number>(),
      dates = new Set<string>(),
      bins = new Map<string, Hub>();
    const bin = o.bin ?? "month";
    for (const l of chart.leaves) {
      const day = saved(l.point.date, bin);
      const name =
        o.mode === "History" ? saved(l.point.date, "year") : l.home.name;
      const lane = JSON.stringify([
        l.point.private,
        o.mode === "History" ? name : l.home.id,
      ]);
      const id = JSON.stringify([lane, day]);
      if (!lanes.has(lane)) lanes.set(lane, lanes.size);
      dates.add(day);
      if (!bins.has(id))
        bins.set(id, {
          ...l.home,
          id,
          name: name + " · " + day,
          members: [],
          y: lanes.get(lane)! * 42,
        });
      const h = bins.get(id)!;
      h.members.push(l.point);
      l.home = h;
      l.links = [h];
    }
    const axis = new Map([...dates].sort().map((v, i) => [v, i * 124]));
    chart.hubs = [...bins.values()];
    for (const h of chart.hubs) {
      h.x = axis.get(saved(h.members[0].date, bin))!;
      h.r = 18;
      h.core = 8 * Math.sqrt(h.members.length);
    }
    const rowHeight = Math.max(
      44,
      Math.max(0, ...chart.hubs.map((h) => h.core)) * 2 + 14,
    );
    for (const h of chart.hubs) {
      h.y = (h.y / 42) * rowHeight;
      h.r = h.core + 7;
    }
    if (!focus)
      for (const [lane, y] of lanes) {
        const first = chart.hubs.find((h) => h.y === y * rowHeight);
        if (first)
          chart.tracks.push({
            x: -60,
            y: y * rowHeight,
            rx: Math.max(1, axis.size - 1) * 124,
            ry: 0,
            label: JSON.parse(lane)[0] ? "Private" : "Saved",
          });
      }
  }
  if (layout === "Synapse" && focus) {
    const center = chart.leaves.find((l) => key(l.point) === focus);
    if (center) {
      const hits = neighbors(
        chart.leaves.map((l) => l.point),
        center.point,
      );
      chart.total = hits.length;
      const chosen = hits.slice(0, o.limit ?? 20);
      for (const [p, why] of chosen) chart.reasons.set(key(p), why.join(" • "));
      const ordered = chart.leaves
        .filter((l) => chart.reasons.has(key(l.point)))
        .sort(
          (a, b) =>
            a.home.name.localeCompare(b.home.name) ||
            key(a.point).localeCompare(key(b.point)),
        );
      const hub = {
        ...center.home,
        id: "focus:" + focus,
        name: center.point.title,
        members: [center.point, ...ordered.map((l) => l.point)],
        core: 5,
        r: 10,
        x: 0,
        y: 0,
      };
      chart.leaves = [center, ...ordered];
      chart.hubs = [hub];
      chart.leaves.forEach((l, i) => {
        l.home = hub;
        l.links = [hub];
        const theta = (tau * (i - 1)) / Math.max(1, ordered.length);
        const r = i ? Math.max(255, ordered.length * 13) : 0;
        l.x = Math.cos(theta) * r;
        l.y = Math.sin(theta) * r;
      });
      return chart;
    }
  }
  if (focus && ["Clustered", "Orbital", "Pulsar"].includes(layout)) {
    const hub = chart.hubs.find((h) => h.id === focus);
    if (hub) {
      const members = new Set(hub.members.map(key));
      chart.hubs = [hub];
      chart.leaves = chart.leaves.filter((l) => members.has(key(l.point)));
      for (const l of chart.leaves) {
        l.home = hub;
        l.links = [hub];
      }
    }
  }
  const orbital = layout === "Orbital",
    pulse = layout === "Pulsar";
  const cols = Math.ceil(Math.sqrt(chart.hubs.length * o.aspect)),
    groups = byHome(chart.leaves);
  chart.hubs.forEach((h, i) => {
    const current = groups.get(h) ?? [];
    if (pulse && !focus) {
      for (const l of current) l.x = l.y = 0;
      return;
    }
    if (!pulse) {
      h.x = (i % cols) * (orbital ? 390 : 225);
      h.y = Math.floor(i / cols) * (orbital ? 250 : 225);
      h.core = 11;
      h.r = orbital ? 162 : Math.min(96, 30 + Math.sqrt(current.length) * 7);
    }
    if (orbital) {
      const tracks = ["≤30 days", "31–365 days", ">365 days", "Undated"];
      for (const [j, label] of tracks.entries())
        chart.tracks.push({
          x: h.x,
          y: h.y,
          rx: 45 + j * 37,
          ry: 27 + j * 22,
          label,
        });
      for (let j = 0; j < 4; j++) {
        const band = current
          .filter((l) => ageBand(l.point.date, o.now) === j)
          .sort((a, b) => b.point.date - a.point.date);
        band.forEach((l, k) => {
          const angle = (tau * k) / band.length + j * 0.36;
          l.x = (45 + j * 37) * Math.cos(angle);
          l.y = (27 + j * 22) * Math.sin(angle);
        });
      }
    } else
      current.forEach((l, j) => {
        const angle = j * 2.399963,
          d =
            h.core +
            7 +
            Math.sqrt((j + 1) / current.length) *
              (focus
                ? Math.max(50, Math.sqrt(current.length) * 10)
                : Math.max(8, h.r - h.core - 12));
        l.x = Math.cos(angle) * d;
        l.y = Math.sin(angle) * d;
      });
  });
  return chart;
}

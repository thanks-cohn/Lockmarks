import { norm, type Entry } from "./model.ts";
export type Point = Entry & { private: boolean; index: number };
export const filter = (p: Point, q: string) =>
  q.startsWith("#")
    ? p.tags.some((t) => t.includes(norm(q.slice(1))))
    : norm([p.title, p.url, ...p.tags].join(" ")).includes(norm(q));
type Vec = { x: number; y: number };
export function draw(
  root: HTMLElement,
  points: Point[],
  mode: string,
  select: (n: number) => void,
) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-label", "Bookmark map");
  const world = document.createElementNS(svg.namespaceURI!, "g");
  svg.append(world);
  root.replaceChildren(svg);
  const hint = document.createElement("div");
  hint.className = "hint";
  root.append(hint);
  let scale = 1,
    dx = 0,
    dy = 0,
    day = false;
  const collapsed = new Set<string>(),
    positions = new Map<string, Vec>();
  let moving: { start: Vec; initial: Vec; key: string } | undefined,
    moved = false;
  const groups = new Map<string, Point[]>();
  const make = (
    tag: string,
    attrs: Record<string, string | number>,
    text?: string,
  ) => {
    const el = document.createElementNS(svg.namespaceURI!, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    if (text) el.textContent = text;
    world.append(el);
    return el;
  };
  function transform() {
    world.setAttribute("transform", `translate(${dx} ${dy}) scale(${scale})`);
    svg.classList.toggle("detail", scale > 1.35);
  }
  function zoom(
    n: number,
    x = root.clientWidth / 2,
    y = root.clientHeight / 2,
  ) {
    const next = Math.max(0.025, Math.min(6, scale * n));
    dx = x - ((x - dx) * next) / scale;
    dy = y - ((y - dy) * next) / scale;
    scale = next;
    transform();
  }
  function fit() {
    if (!groups.size) return;
    const box = (world as SVGGElement).getBBox();
    scale = Math.min(
      1.6,
      (root.clientWidth - 60) / box.width,
      (root.clientHeight - 60) / box.height,
    );
    dx = root.clientWidth / 2 - (box.x + box.width / 2) * scale;
    dy = root.clientHeight / 2 - (box.y + box.height / 2) * scale;
    transform();
  }
  function interactive(el: Element, text: string, action: () => void) {
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", text);
    for (const type of ["focus", "pointerenter"])
      el.addEventListener(type, () => (hint.textContent = text));
    for (const type of ["blur", "pointerleave"])
      el.addEventListener(type, () => (hint.textContent = ""));
    el.addEventListener("click", () => {
      if (!moved) action();
    });
    el.addEventListener("keydown", (e) => {
      if (["Enter", " "].includes((e as KeyboardEvent).key)) {
        e.preventDefault();
        action();
      }
    });
  }
  function render(reset = false) {
    world.replaceChildren();
    groups.clear();
    hint.textContent = "";
    for (const r of points) {
      let names = r.tags.length ? r.tags : ["Untagged"];
      if (mode === "History")
        names = [new Date(r.date).toISOString().slice(0, day ? 10 : 7)];
      if (mode === "Website") {
        try {
          names = [
            new URL(r.url).hostname.toLowerCase().replace(/^www\./, "") ||
              "Local",
          ];
        } catch {
          names = ["Other"];
        }
      }
      for (const name of names) {
        const key = Number(r.private) + name;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key)!.push(r);
      }
    }
    const keys = [...groups.keys()].sort((a, b) =>
      mode === "History"
        ? a.slice(1).localeCompare(b.slice(1))
        : a.localeCompare(b),
    );
    const coords = new Map<number, Vec>(),
      labels: Vec[] = [];
    const radius = Math.max(
      118,
      Math.sqrt(Math.max(1, ...Array.from(groups.values(), (r) => r.length))) *
        10 +
        53,
    );
    const spacing = radius * 2 + 50;
    keys.forEach((key, i) => {
      const secret = key[0] === "1",
        rows = groups.get(key)!,
        color = secret ? "#c03832" : ["#4685bc", "#3c9983", "#cf9231"][i % 3];
      const center = positions.get(key) ?? {
        x: (i % 3) * spacing + (Math.floor(i / 3) % 2) * 60,
        y: Math.floor(i / 3) * spacing,
      };
      positions.set(key, center);
      const { x, y } = center;
      make("circle", {
        cx: x,
        cy: y,
        r: radius,
        fill: color,
        "fill-opacity": 0.044,
        stroke: color,
        "stroke-opacity": 0.23,
        "stroke-dasharray": "4 5",
      });
      if (!collapsed.has(key))
        rows.forEach((r, n) => {
          const a = n * 2.39996 + i,
            d = 68 + (radius - 76) * Math.sqrt((n + 0.5) / rows.length);
          const point = coords.get(r.index) ?? {
            x: x + d * Math.cos(a),
            y: y + d * Math.sin(a),
          };
          coords.set(r.index, point);
          make("line", {
            x1: x,
            y1: y,
            x2: point.x,
            y2: point.y,
            stroke: color,
            "stroke-width": 0.85,
            "stroke-opacity": 0.5,
          });
        });
    });
    keys.forEach((key, i) => {
      const { x, y } = positions.get(key)!,
        secret = key.startsWith("1"),
        name = key.slice(1);
      const color = secret
        ? "#c03832"
        : ["#4685bc", "#3c9983", "#cf9231"][i % 3];
      if (secret)
        make("circle", {
          cx: x,
          cy: y,
          r: 53,
          stroke: "#181817",
          fill: "none",
        });
      const hub = make("circle", {
        cx: x,
        cy: y,
        r: 49,
        stroke: color,
        "stroke-width": 2,
        fill: "#fffcf5",
        "data-key": key,
      });
      interactive(hub, (secret ? "Private " : "Chrome ") + name, () => {
        if (collapsed.has(key)) collapsed.delete(key);
        else collapsed.add(key);
        render();
      });
      make(
        "text",
        { x, y: y - 1, "text-anchor": "middle" },
        name.length > 12 ? name.slice(0, 11) + "…" : name,
      );
      make(
        "text",
        { x, y: y + 16, "text-anchor": "middle", fill: color },
        (collapsed.has(key) ? "+ " : "") + groups.get(key)!.length,
      );
      labels.push({ x, y });
    });
    for (const r of points) {
      const p = coords.get(r.index);
      if (!p) continue;
      const { x, y } = p;
      if (r.private)
        make("circle", { cx: x, cy: y, r: 8, fill: "#fff", stroke: "#191918" });
      const dot = make("circle", {
        cx: x,
        cy: y,
        r: 5,
        fill: r.private ? "#cf382b" : "#386990",
        stroke: r.private ? "#111" : "white",
        "data-index": r.index,
      });
      interactive(
        dot,
        (r.private ? "Private · " : "Chrome · ") + r.title + " · " + r.url,
        () => select(r.index),
      );
      if (
        !labels.some((q) => Math.abs(q.x - x) < 116 && Math.abs(q.y - y) < 30)
      ) {
        make(
          "text",
          { x: x + 8, y: y + 3, class: "label" },
          r.title.slice(0, 16),
        );
        labels.push(p);
      }
    }
    if (!keys.length)
      make("text", { x: 36, y: 60 }, "No bookmarks in this view.");
    if (reset) fit();
  }
  svg.onwheel = (e) => {
    e.preventDefault();
    zoom(Math.exp(-e.deltaY * 0.0015), e.offsetX, e.offsetY);
  };
  svg.onpointerdown = (e) => {
    moved = false;
    const key = (e.target as Element).getAttribute("data-key") || "";
    moving = {
      key,
      start: { x: e.clientX, y: e.clientY },
      initial: positions.get(key) ?? { x: dx, y: dy },
    };
  };
  svg.onpointermove = (e) => {
    if (!moving || !e.buttons) return;
    const { start, initial, key } = moving,
      x = e.clientX - start.x,
      y = e.clientY - start.y;
    if (Math.abs(x) + Math.abs(y) < 4) return;
    moved = true;
    svg.setPointerCapture(e.pointerId);
    if (key) {
      positions.set(key, {
        x: initial.x + x / scale,
        y: initial.y + y / scale,
      });
      render();
    } else {
      dx = initial.x + x;
      dy = initial.y + y;
      transform();
    }
  };
  svg.onpointerup = svg.onpointercancel = () => (moving = undefined);
  render(true);
  return (cmd: string) => {
    if (cmd === "Fit") fit();
    else if (cmd === "Reset") {
      positions.clear();
      collapsed.clear();
      render(true);
    } else if (cmd === "Days / months") {
      day = !day;
      positions.clear();
      render(true);
    } else zoom(cmd === "+" ? 1.3 : 1 / 1.3);
  };
}

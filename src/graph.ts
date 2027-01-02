import { visible, placeLabels } from "./labels.ts";
import { queryFor } from "./search.ts";
import { controls, type Action } from "./menu.ts";
import { prefs, previews } from "./preview.ts";
import { select } from "d3-selection";
import { zoom, zoomIdentity, type ZoomTransform } from "d3-zoom";
import { drag, dragEnable } from "d3-drag";
import {
  arrange,
  physics,
  key,
  title,
  host,
  type Hub,
  type Point,
  type Leaf,
  type XY,
} from "./layout.ts";

const move = (p: XY) => `translate(${p.x},${p.y})`;
const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));
type Box = { x: number; y: number; w: number; h: number };
const center = (b: Box): [number, number] => [b.x + b.w / 2, b.y + b.h / 2];
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function bounds() {
  const drawer = document.querySelector("aside")!,
    tools = document.querySelector(".tools")!.getBoundingClientRect();
  const end = drawer.hidden ? innerWidth : drawer.getBoundingClientRect().left;
  const x = innerWidth > 760 ? tools.right + 14 : 14;
  return { x, y: 88, w: end - x - 15, h: innerHeight - 162 };
}
export function graph(
  root: HTMLElement,
  initialMode: string,
  open: (p: Point) => Promise<void>,
) {
  const preview = previews(document.getElementById("preview")!, open);
  const surface = select(root);
  const world = surface
    .append("svg")
    .attr("class", "world")
    .attr("aria-label", "Bookmark map");
  const cross = world.append("g"),
    islands = world.append("g"),
    dots = world.append("g"),
    labels = surface.append("div").attr("class", "labels");
  const hint = select(root).append("div").attr("class", "hint");
  const caption = select(root)
    .append("div")
    .attr("class", "caption")
    .attr("role", "status");
  const abort = new AbortController();
  let mode = initialMode,
    day = false,
    dead = false,
    blocked = false,
    frame = 0,
    measure = 0,
    animation = 0,
    layoutNeeded = false,
    initialized = false,
    gesture = false;
  let view: Box | undefined,
    camera = zoomIdentity;
  let unlocked = false;
  let points: Point[] = [],
    hubs: Hub[] = [],
    leaves: Leaf[] = [],
    query = "",
    focus = "",
    selected = "",
    active: Hub | undefined;
  let sim: ReturnType<typeof physics> | undefined;
  const folded = new Set<string>();
  const matching = new Set<string>();
  let render: (movingLeaves?: boolean) => void = () => {};
  let completeRegroup: (() => void) | undefined,
    moved = false;
  let sizeBucket = 0;
  const menu = controls(
    root,
    abort.signal,
    () => {
      preview.clear();
      highlight();
    },
    () => ({ points, hubs, query, matching }),
    (h) => fit([h], 7),
  );
  const behavior = zoom<HTMLElement, unknown>()
    .scaleExtent([0.025, 16])
    .clickDistance(4)
    .filter(
      (e) =>
        !dead &&
        !blocked &&
        !menu.busy() &&
        !e.shiftKey &&
        !active &&
        (!e.button || e.type === "wheel") &&
        (e.type === "wheel" || !e.target.closest(".hub,.leaf")),
    )
    .on("start", (e) => {
      if (e.sourceEvent) {
        gesture = true;
        preview.interrupt();
        if (focus) highlight();
      }
    })
    .on("end", () => {
      gesture = false;
    })
    .on("zoom", (e) => {
      if (dead || blocked) return;
      const prev = camera.k;
      camera = e.transform;
      world.style(
        "transform",
        `translate3d(${camera.x}px,${camera.y}px,0) scale(${camera.k})`,
      );
      if (prev !== camera.k) hitSizes();
      requestLabels();
    });
  surface.call(behavior).on("dblclick.zoom", null);
  function set(t: ZoomTransform) {
    if (!dead && !blocked) surface.call(behavior.transform, t);
  }
  function hitSizes() {
    // Keep hit slop in screen pixels without invalidating every SVG style on each wheel event.
    const bucket = 2 ** (Math.round(Math.log2(camera.k) * 3) / 3);
    if (bucket === sizeBucket) return;
    sizeBucket = bucket;
    world
      .style("--target", Math.max(4, 8 / bucket) + "px")
      .style("--hub-target", Math.max(8, 11 / bucket) + "px");
  }
  function resize() {
    if (dead || measure) return;
    measure = requestAnimationFrame(() => {
      measure = 0;
      const next = bounds();
      blocked = next.w < 90 || next.h < 60;
      root.inert = blocked;
      if (blocked) return;
      if (view) {
        const [x, y] = center(view),
          [nx, ny] = center(next);
        if (x !== nx || y !== ny) {
          const shift = (t: ZoomTransform) =>
            zoomIdentity.translate(t.x + nx - x, t.y + ny - y).scale(t.k);

          set(shift(camera));
        }
      }
      view = next;
      if (layoutNeeded) layout(true, false);
      requestLabels();
    });
  }
  const observer = new ResizeObserver(resize);
  for (const el of [
    root,
    document.querySelector("aside")!,
    document.querySelector(".tools")!,
    document.querySelector("#preview")!,
    document.querySelector(".searchbar")!,
  ])
    observer.observe(el);
  document.fonts.addEventListener("loadingdone", requestLabels, {
    signal: abort.signal,
  });
  const watch = new MutationObserver(requestLabels);
  watch.observe(document.querySelector(".searchbar")!, {
    childList: true,
    subtree: true,
    attributes: true,
  });
  function requestLabels() {
    if (!dead && !frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!dead && !blocked) label();
      });
  }
  const canvas = document.createElement("canvas").getContext("2d")!;
  canvas.font = "600 12px system-ui";
  function label() {
    const occupied: Box[] = [],
      texts: {
        id: string;
        x: number;
        y: number;
        text: string;
        priv: boolean;
        offset?: number;
      }[] = [];
    const tools = document.querySelector(".tools")!.getBoundingClientRect();
    occupied.push({ x: tools.x, y: tools.y, w: tools.width, h: tools.height });
    const right = document.querySelector("aside")!.hidden
      ? innerWidth
      : document.querySelector("aside")!.getBoundingClientRect().left;
    const add = (
      id: string,
      name: string,
      x: number,
      y: number,
      priv: boolean,
    ) => {
      if (x < 0 || x > right || y < 80 || y > innerHeight - 45) return;
      const text = name.length > 24 ? name.slice(0, 23) + "…" : name;
      const w = canvas.measureText(text).width + 14,
        b = { x: x - w / 2, y: y - 11, w, h: 22 };
      if (
        b.x < 4 ||
        b.x + w > right - 4 ||
        occupied.some(
          (a) =>
            b.x < a.x + a.w &&
            b.x + w > a.x &&
            b.y < a.y + a.h &&
            b.y + b.h > a.y,
        )
      )
        return;
      occupied.push(b);
      texts.push({ id, text, x, y, priv });
    };
    const priority = (h: Hub) =>
      h.id === focus || h.id === selected
        ? 1e6
        : matching.has(h.id)
          ? 1e5
          : h.members.length;
    const allParents = mode === "Website" && prefs().parents;
    for (const h of [...hubs].sort((a, b) => priority(b) - priority(a))) {
      if (allParents) {
        const x = camera.applyX(h.x),
          y = camera.applyY(h.y);
        if (visible(x, y, h.r * camera.k, right))
          texts.push({
            id: h.id,
            text: h.name,
            x,
            y,
            offset: h.core * camera.k + 6,
            priv: h.private,
          });
        continue;
      }

      const x = camera.applyX(h.x),
        y = camera.applyY(h.y);
      if (
        h.r * camera.k < 40 &&
        texts.length >= (innerWidth < 600 ? 7 : 16) &&
        priority(h) < 1e5
      )
        continue;
      add(
        h.id,
        (folded.has(h.id) ? "+ " : "") + h.name,
        x,
        y + h.core * camera.k + 13,
        h.private,
      );
    }
    if (!allParents && camera.k > 2.3)
      for (const l of leaves)
        if (!folded.has(l.home.id))
          add(
            key(l.point),
            title(l.point),
            camera.applyX(l.home.x + l.x),
            camera.applyY(l.home.y + l.y) + 14,
            l.point.private,
          );
    if (query)
      texts.sort(
        (a, b) => Number(matching.has(a.id)) - Number(matching.has(b.id)),
      );
    labels
      .classed("parents", allParents)
      .style("--name-width", Math.max(10, Math.min(340, right - 12)) + "px")
      .selectAll<HTMLSpanElement, (typeof texts)[number]>("span")
      .data(texts, (d) => d.id)
      .join("span")
      .style(
        "transform",
        (d) => `translate(${d.x}px,${d.y}px) translate(-50%,-50%)`,
      )
      .attr("class", (d) => (d.priv ? "secret" : ""))
      .each(function (d) {
        if (this.textContent !== d.text) this.textContent = d.text;
        this.classList.toggle("dim", !!query && !matching.has(d.id));
        if (allParents) {
          this.dataset.x = String(d.x);
          this.dataset.y = String(d.y);
          this.dataset.offset = String(d.offset);
        }
      });
    if (allParents) placeLabels(labels.node()!, right);
  }
  function fit(list = hubs, maximum = 3.5) {
    if (!view || !list.length) return;
    let left = Infinity,
      right = -Infinity,
      top = Infinity,
      bottom = -Infinity;
    for (const h of list) {
      left = Math.min(left, h.x - h.r);
      right = Math.max(right, h.x + h.r);
      top = Math.min(top, h.y - h.r);
      bottom = Math.max(bottom, h.y + h.r);
    }
    const k = clamp(
      Math.min((view.w - 18) / (right - left), (view.h - 24) / (bottom - top)),
      0.025,
      maximum,
    );
    const [x, y] = center(view);
    set(
      zoomIdentity
        .translate(x, y)
        .scale(k)
        .translate(-(left + right) / 2, -(top + bottom) / 2),
    );
  }
  function highlight(id = "", description = "") {
    if (dead || (id && (gesture || active))) return;
    focus = id;
    hint.text(description);
    world
      .selectAll<SVGGElement, Hub>(".hub")
      .classed(
        "related",
        (h) => h.id === id || h.members.some((r) => key(r) === id),
      );
    dots
      .selectAll<SVGGElement, Leaf>(".leaf")
      .classed(
        "related",
        (l) => key(l.point) === id || l.links.some((h) => h.id === id),
      );
    cross
      .selectAll<SVGLineElement, { l: Leaf; h: Hub }>("line")
      .classed("related", (d) => d.h.id === id || key(d.l.point) === id);
    requestLabels();
  }
  function hidden() {
    islands
      .selectAll<SVGGElement, Hub>(".hub")
      .attr("aria-expanded", (h) => String(!folded.has(h.id)))
      .each(function (h) {
        const count =
          query && folded.has(h.id)
            ? h.members.filter((p) => matching.has(key(p))).length
            : 0;
        const badge = this.querySelector("text")!;
        badge.textContent = count ? String(count) : "";
        this.setAttribute(
          "aria-label",
          (h.private ? "Private · " : "") +
            h.name +
            " · " +
            h.members.length +
            (count ? " · " + count + " matching" : ""),
        );
      });
    dots
      .selectAll<SVGGElement, Leaf>(".leaf")
      .attr("display", (l) => (folded.has(l.home.id) ? "none" : null));
    cross
      .selectAll<SVGLineElement, { l: Leaf; h: Hub }>("line")
      .attr("display", (d) =>
        folded.has(d.h.id) || folded.has(d.l.home.id) ? "none" : null,
      );
    requestLabels();
  }
  function toggle(h: Hub) {
    if (dead) return;
    selected = h.id;
    if (folded.has(h.id)) folded.delete(h.id);
    else folded.add(h.id);
    hidden();
  }
  function stop() {
    cancelAnimationFrame(animation);
    animation = 0;
    if (!dead) completeRegroup?.();
    completeRegroup = undefined;
    sim?.stop();
  }
  function release() {
    if (!active || dead) return;
    const h = active;
    active = undefined;
    h.fx = h.fy = null;
    if (!moved) return;
    if (reduced()) {
      sim?.alpha(0.23).tick(24);
      render();
      return;
    }
    function settle() {
      if (dead || !sim) return;
      sim.tick(2);
      render();
      if (sim.alpha() > 0.004) animation = requestAnimationFrame(settle);
    }
    sim?.alpha(0.24);
    settle();
  }
  function cancelGesture() {
    if (active || gesture) {
      select(window).on(".drag", null).on(".zoom", null);
      dragEnable(window);
      gesture = false;
    }
    release();
  }
  window.addEventListener("blur", cancelGesture, { signal: abort.signal });
  window.addEventListener("pointercancel", cancelGesture, {
    signal: abort.signal,
  });
  const dragging = drag<SVGGElement, Hub>()
    .filter((e) => !e.button && !e.shiftKey && !menu.busy())
    .container(() => world.node()!)
    .clickDistance(4)
    .on("start", (_, h) => {
      if (dead) return;
      stop();
      preview.interrupt();
      highlight();
      active = h;
      moved = false;
      h.fx = h.x;
      h.fy = h.y;
    })
    .on("drag", (e, h) => {
      if (dead || h !== active) return;
      moved = true;
      h.fx = h.x = e.x;
      h.fy = h.y = e.y;
      sim?.alpha(0.4).tick(2);
      render();
    })
    .on("end", release);
  function bind() {
    const groups = islands
      .selectAll<SVGGElement, Hub>("g.hub")
      .data(hubs, (h) => h.id)
      .join((enter) => {
        const group = enter
          .append("g")
          .attr("class", "hub")
          .attr("role", "button")
          .attr("tabindex", 0);
        for (const name of ["boundary", "outer", "core", "hit"])
          group.append("circle").attr("class", name);
        group
          .append("text")
          .attr("text-anchor", "middle")
          .attr("dy", ".35em")
          .attr("class", "matchCount");
        return group;
      })
      .attr("data-hub", (h) => h.id)
      .style("color", (h) => h.color)
      .classed("secret", (h) => h.private);
    const description = (h: Hub) =>
      (h.private ? "Private · " : "") + h.name + " · " + h.members.length;
    groups
      .attr("aria-label", description)
      .on("pointerenter focus", (_, h) => highlight(h.id, description(h)))
      .on("pointerleave blur", () => highlight())
      .on("click", (_, h) => toggle(h))
      .on("keydown", (e, h) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle(h);
        }
        if (e.key === "f") fit([h], 7);
      })
      .call(dragging);
    groups.select(".boundary").attr("r", (h) => h.r);
    groups.select(".outer").attr("r", (h) => h.core + 3);
    groups.select(".core").attr("r", (h) => h.core);
    groups.select(".hit").attr("r", (h) => h.core);
    const satellites = dots
      .selectAll<SVGGElement, Leaf>("g.leaf")
      .data(leaves, (l) => key(l.point))
      .join((enter) => {
        const g = enter
          .append("g")
          .attr("class", "leaf")
          .attr("role", "button")
          .attr("tabindex", 0);
        g.append("line");
        for (const name of ["outer", "dot", "hit"])
          g.append("circle").attr("class", name);
        return g;
      })
      .attr("data-key", (l) => key(l.point))
      .style("color", (l) => l.home.color)
      .classed("secret", (l) => l.point.private);
    const describe = (l: Leaf) =>
      (l.point.private ? "Private · " : "") +
      title(l.point) +
      " · " +
      host(l.point);
    const choose = (l: Leaf, e: Event) => {
      if (!dead && (!query || matching.has(key(l.point)))) {
        selected = l.home.id;
        preview.card(
          l.point,
          e.currentTarget as SVGElement,
          true,
          e.type === "keydown",
        );
        requestLabels();
      }
    };
    satellites
      .attr("aria-label", describe)
      .on("pointerenter focus", (e, l) => {
        if (
          dead ||
          (query && !matching.has(key(l.point))) ||
          menu.busy() ||
          gesture ||
          active ||
          ("pointerType" in e && e.pointerType === "touch")
        )
          return;
        highlight(key(l.point));
        preview.enter(l.point, e.currentTarget as SVGElement);
      })
      .on("pointerleave blur", () => {
        highlight();
        preview.leave();
      })
      .on("click", (e, l) => choose(l, e))
      .on("keydown", (e, l) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          choose(l, e);
        }
      });
    satellites.select(".dot").attr("r", 3.25);
    satellites.select(".outer").attr("r", 5);
    const spokes = satellites.select<SVGLineElement>("line");
    const edges = cross
      .selectAll<SVGLineElement, { l: Leaf; h: Hub }>("line")
      .data(
        leaves.flatMap((l) => l.links.slice(1).map((h) => ({ l, h }))),
        (d) => key(d.l.point) + d.h.id,
      )
      .join("line")
      .style("color", (d) => d.h.color);
    groups.attr("data-order", (_, i) => i);
    satellites.attr("data-order", (_, i) => i);
    edges.attr("data-order", (_, i) => i);
    render = (movingLeaves = false) => {
      if (dead) return;
      groups.attr("transform", move);
      satellites.attr("transform", (l) =>
        move({ x: l.home.x + l.x, y: l.home.y + l.y }),
      );
      if (movingLeaves)
        spokes
          .attr(
            "x2",
            (l) => -l.x * Math.max(0, 1 - l.home.core / Math.hypot(l.x, l.y)),
          )
          .attr(
            "y2",
            (l) => -l.y * Math.max(0, 1 - l.home.core / Math.hypot(l.x, l.y)),
          );
      edges
        .attr("x1", (d) => d.l.home.x + d.l.x)
        .attr("y1", (d) => d.l.home.y + d.l.y)
        .attr("x2", (d) => d.h.x)
        .attr("y2", (d) => d.h.y);
      requestLabels();
    };
    hitSizes();
    hidden();
  }
  function layout(reset: boolean, animate: boolean) {
    if (!view) {
      layoutNeeded = true;
      return;
    }
    preview.clear();
    layoutNeeded = false;
    cancelGesture();
    stop();
    const old = new Map(
      leaves.map((l) => [
        key(l.point),
        { x: l.home.x + l.x, y: l.home.y + l.y },
      ]),
    );
    const prior = new Map((reset ? [] : hubs).map((h) => [h.id, h]));
    const aspect = clamp(view.w / view.h, 0.6, 2.4);
    ({ hubs, leaves } = arrange(points, mode, day, aspect, prior));
    sim = physics(hubs, aspect);
    sim.tick(hubs.length > 300 ? 26 : 42);
    for (const h of hubs) h.fx = h.fy = null;
    bind();
    render(true);
    if (reset || !initialized) fit();
    initialized = true;
    search(query);
    if (animate && !reduced()) {
      const targets = leaves.map((l) => ({
        l,
        x: l.x,
        y: l.y,
        start: old.get(key(l.point)),
      }));
      const start = performance.now();
      function step(now: number) {
        if (dead) return;
        const a = Math.pow(1 - clamp((now - start) / 330, 0, 1), 3);
        for (const { l, x, y, start } of targets)
          if (start) {
            l.x = x + (start.x - l.home.x - x) * a;
            l.y = y + (start.y - l.home.y - y) * a;
          }
        render(true);
        if (!a) completeRegroup = undefined;
        if (a > 0) animation = requestAnimationFrame(step);
      }
      completeRegroup = () => step(start + 330);
      step(start);
    }
  }
  function search(s: string) {
    if (dead) return;
    preview.clear();
    menu.reset();
    query = s.trim();

    matching.clear();
    const result = queryFor(query, unlocked);
    let count = 0;
    for (const l of leaves)
      if (query && result.matches(l.point)) {
        count++;
        matching.add(key(l.point));
        for (const h of l.links) {
          matching.add(h.id);
        }
      }
    dots
      .selectAll<SVGGElement, Leaf>(".leaf")
      .classed("dim", (l) => !!query && !matching.has(key(l.point)));
    islands
      .selectAll<SVGGElement, Hub>(".hub")
      .classed("dim", (h) => !!query && !matching.has(h.id));
    cross
      .selectAll<SVGLineElement, { l: Leaf }>("line")
      .classed("dim", (d) => !!query && !matching.has(key(d.l.point)));
    caption.text(
      result.error
        ? ""
        : query
          ? count
            ? count + " matches"
            : "No matching bookmarks"
          : points.length
            ? ""
            : "Save a bookmark to start your map",
    );
    // Layer order is restored from the bound dataset, not the last query.
    if (query || root.classList.contains("filtered")) {
      root.classList.toggle("filtered", !!query);
      for (const g of [dots.node()!, islands.node()!, cross.node()!]) {
        const nodes = Array.from(g.children);
        nodes.sort(
          (a, b) =>
            Number(a.classList.contains("dim")) * -1 +
              Number(b.classList.contains("dim")) ||
            Number(a.getAttribute("data-order")) -
              Number(b.getAttribute("data-order")),
        );
        for (let i = 0; i < nodes.length; i++)
          if (g.children[i] !== nodes[i])
            g.insertBefore(nodes[i], g.children[i]);
      }
    }
    hidden();
  }
  function command(cmd: string) {
    if (!view || dead) return;
    if (cmd === "Fit") fit();
    else if (
      cmd === "Reset" ||
      cmd === "Days / months" ||
      ["Tags", "Website", "History", "Folder"].includes(cmd)
    ) {
      if (cmd === "Days / months") day = !day;
      else if (cmd !== "Reset") mode = cmd;
      query = selected = focus = "";
      hint.text("");

      folded.clear();
      layout(true, cmd !== "Reset");
    } else
      surface.call(behavior.scaleBy, cmd === "+" ? 1.3 : 1 / 1.3, center(view));
  }
  function preferencesChanged() {
    preview.clear();
    requestLabels();
    const select = document.querySelector<HTMLSelectElement>("#cardMode"),
      toggle = document.querySelector<HTMLInputElement>("#parents");
    if (select) select.value = prefs().hover ? "hover" : "click";
    if (toggle) toggle.checked = prefs().parents;
  }
  window.addEventListener(
    "storage",
    (e) => {
      if (e.key === "parents" || e.key === "cardMode") preferencesChanged();
    },
    { signal: abort.signal },
  );
  resize();
  return {
    preferencesChanged,
    dismiss: preview.clear,
    drawer: preview.interrupt,
    resize,
    search,
    command,
    update(data: Point[], fn: Action, open: boolean) {
      unlocked = open;
      menu.set(fn);
      menu.reset();
      if (dead) return;
      points = data;
      hint.text("");
      focus = "";
      layout(!initialized, false);
    },
    dispose() {
      if (dead) return;
      dead = true;
      menu.reset();
      menu.set(() => {});
      preview.dispose();
      cancelGesture();
      stop();
      abort.abort();
      observer.disconnect();
      watch.disconnect();
      cancelAnimationFrame(measure);
      cancelAnimationFrame(frame);
      behavior.on("zoom start end", null);
      surface.on(".zoom", null).on(".drag", null);
      surface
        .selectAll("*")
        .on(".drag", null)
        .on("click keydown focus blur pointerenter pointerleave", null)
        .datum(null);

      root.replaceChildren();
      points = [];
      hubs = [];
      leaves = [];

      active = undefined;
      sim = undefined;
      render = () => {};
      matching.clear();
      folded.clear();
    },
  };
}

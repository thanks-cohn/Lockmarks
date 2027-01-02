import { key, type Point, type Hub } from "./layout.ts";
export type Action = (name: string, rows: Point[], filtered: boolean) => void;
export function controls(
  root: HTMLElement,
  signal: AbortSignal,
  hide: () => void,
  state: () => {
    points: Point[];
    hubs: Hub[];
    query: string;
    matching: Set<string>;
  },
  fit: (h: Hub) => void,
) {
  const selected = new Set<string>();
  let menu: HTMLElement | undefined,
    box: HTMLElement | undefined,
    action: Action = () => {},
    start = [0, 0],
    suppress = false;
  root.tabIndex = 0;
  function paint() {
    root.querySelectorAll<SVGGElement>(".leaf").forEach((g) => {
      const yes = selected.has(g.dataset.key!);
      g.classList.toggle("picked", yes);
      g.setAttribute("aria-pressed", String(yes));
    });
  }
  function close() {
    menu?.remove();
    menu = undefined;
  }
  function end() {
    box?.remove();
    box = undefined;
  }
  function reset() {
    close();
    end();
    if (selected.size) {
      selected.clear();
      paint();
    }
  }
  function open(e: MouseEvent | KeyboardEvent) {
    e.preventDefault();
    e.stopPropagation();
    hide();
    close();
    const target = e.target as Element,
      node = target.closest<SVGGElement>(".leaf,.hub") || root;
    const { points, hubs, query, matching } = state(),
      h = node.dataset.hub && hubs.find((x) => x.id === node.dataset.hub),
      p = points.find((x) => key(x) === node.dataset.key);
    const group = !!h || !!(p && selected.has(key(p)));
    const rows = (
      h
        ? h.members
        : p
          ? group
            ? points.filter((x) => selected.has(key(x)))
            : [p]
          : []
    ).filter((x) => !query || matching.has(key(x)));
    const el = (menu = document.createElement("section"));
    el.id = "context";
    el.setAttribute("role", "menu");
    function dismiss() {
      node.focus({ preventScroll: true });
      close();
      hide();
    }
    function item(label: string, fn: () => void) {
      const b = document.createElement("button");
      b.textContent = label;
      b.setAttribute("role", "menuitem");
      b.onclick = () => {
        dismiss();
        fn();
      };
      el.append(b);
    }
    if (h || p) {
      const head = document.createElement("b");
      head.textContent =
        (h ? h.name : group ? "Selected" : "Bookmark") +
        " · " +
        rows.length +
        (query ? " matching" : "");
      el.append(head);
      if (h) {
        item("Focus", () => fit(h));
        item("View members", () => action("view", rows, !!query));
        item("Select members", () => {
          for (const r of rows) selected.add(key(r));
          paint();
        });
      }
      if (rows.length) {
        if (!group)
          for (const name of ["Open", "Edit"])
            item(name, () => action(name, rows, !!query));
        item(h ? "Assign tags" : "Manage tags", () =>
          action("tags", rows, !!query),
        );
        for (const priv of [false, true]) {
          const batch = rows.filter((x) => x.private === priv);
          if (batch.length)
            item(
              "Move " +
                batch.length +
                (query ? " matching" : "") +
                " to " +
                (priv ? "Layer 1" : "Layer 2"),
              () => action("move", batch, !!query),
            );
        }
        if (!group)
          for (const name of ["Duplicate", "Delete"])
            item(name, () => action(name, rows, !!query));
      }
    } else
      for (const name of [
        "Fit",
        "Reset",
        "Website",
        "Tags",
        "History",
        "Folder",
      ])
        item(name, () => document.getElementById(name)?.click());
    if (selected.size) item("Clear selection", reset);
    if (!el.querySelector("button")) item("Close", close);
    root.parentElement!.append(el);
    const r = node.getBoundingClientRect(),
      x = e instanceof MouseEvent ? e.clientX : r.left + r.width / 2,
      y = e instanceof MouseEvent ? e.clientY : r.top + r.height / 2;
    el.style.left =
      Math.max(6, Math.min(x, innerWidth - el.offsetWidth - 6)) + "px";
    el.style.top =
      Math.max(6, Math.min(y, innerHeight - el.offsetHeight - 6)) + "px";
    const buttons = Array.from(el.querySelectorAll("button"));
    el.onkeydown = (e) => {
      if (e.key === "Escape" || e.key === "Tab") {
        e.preventDefault();
        e.stopPropagation();
        dismiss();
      }
      if (["ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
        buttons[
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? buttons.length - 1
              : (i + (e.key === "ArrowUp" ? -1 : 1) + buttons.length) %
                buttons.length
        ].focus();
      }
    };
    buttons[0].focus({ preventScroll: true });
  }
  const opts = { capture: true, signal };
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (menu && !menu.contains(e.target as Node)) close();
    },
    opts,
  );
  window.addEventListener(
    "blur",
    () => {
      close();
      end();
    },
    { signal },
  );
  window.addEventListener("resize", close, { signal });
  root.addEventListener("contextmenu", open, opts);
  function toggle(e: MouseEvent | KeyboardEvent) {
    const id = (e.target as Element).closest<SVGGElement>(".leaf")?.dataset.key;
    if (!id || !(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    e.stopPropagation();
    hide();
    if (state().query && !state().matching.has(id)) return;
    if (!selected.delete(id)) selected.add(id);
    paint();
  }
  root.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey)) open(e);
      else if (e.key === " " || e.key === "Enter") toggle(e);
      else if (e.key === "Escape") reset();
    },
    opts,
  );
  root.addEventListener(
    "click",
    (e) => {
      if (suppress) {
        e.preventDefault();
        e.stopPropagation();
        suppress = false;
      } else toggle(e);
    },
    opts,
  );
  root.addEventListener(
    "pointerdown",
    (e) => {
      suppress = false;
      if (!e.shiftKey || e.button) return;
      hide();
      e.preventDefault();
      e.stopPropagation();
      root.setPointerCapture(e.pointerId);
      box = document.createElement("div");
      box.id = "marquee";
      root.append(box);
      start = [e.clientX, e.clientY];
    },
    opts,
  );
  root.addEventListener(
    "pointermove",
    (e) => {
      if (!box) return;
      Object.assign(box.style, {
        left: Math.min(start[0], e.clientX) + "px",
        top: Math.min(start[1], e.clientY) + "px",
        width: Math.abs(start[0] - e.clientX) + "px",
        height: Math.abs(start[1] - e.clientY) + "px",
      });
    },
    opts,
  );
  root.addEventListener(
    "pointerup",
    () => {
      if (!box) return;
      const r = box.getBoundingClientRect();
      root
        .querySelectorAll<SVGElement>(".leaf:not(.dim) .dot")
        .forEach((dot) => {
          const b = dot.getBoundingClientRect(),
            x = b.left + b.width / 2,
            y = b.top + b.height / 2;
          if (
            b.width &&
            x >= r.left &&
            x <= r.right &&
            y >= r.top &&
            y <= r.bottom
          )
            selected.add(dot.parentElement!.dataset.key!);
        });
      suppress = true;
      end();
      paint();
    },
    opts,
  );
  root.addEventListener("pointercancel", end, opts);
  return {
    reset,
    paint,
    close,
    busy: () => !!(box || menu),
    set(fn: Action) {
      action = fn;
    },
  };
}

const key = "previewPlacement";
export const anchors = [
  "Top left",
  "Top center",
  "Top right",
  "Middle left",
  "Center",
  "Middle right",
  "Bottom left",
  "Bottom center",
  "Bottom right",
];
type Position = { v: 1; mode: string; x: number; y: number };
const initial: Position = { v: 1, mode: "Auto", x: 0.5, y: 1 };
const fraction = (n: number) => Math.min(1, Math.max(0, n));
export function placement(raw: string | null): Position {
  try {
    const p = JSON.parse(raw || "null");
    if (
      p?.v === 1 &&
      ["Auto", "Custom", ...anchors].includes(p.mode) &&
      [p.x, p.y].every((n) => Number.isFinite(n) && fraction(n) === n)
    )
      return { v: 1, mode: p.mode, x: p.x, y: p.y };
  } catch {
    /* Invalid device-local settings must not block the graph. */
  }
  return { ...initial };
}
const read = () => placement(localStorage.getItem(key));
function save(p: Position) {
  if (p.mode === "Auto") localStorage.removeItem(key);
  else localStorage.setItem(key, JSON.stringify(p));
  window.dispatchEvent(new Event("placementchange"));
}
export function placementSettings(panel: HTMLElement) {
  const row = document.createElement("label"),
    select = document.createElement("select"),
    reset = document.createElement("button");
  select.id = "placement";
  for (const mode of ["Auto", ...anchors, "Custom"])
    select.add(new Option(mode, mode));
  select.value = read().mode;
  select.onchange = () => save({ ...read(), mode: select.value });
  row.append("Preview position", select);
  reset.id = "resetPlacement";
  reset.type = "button";
  reset.textContent = "Reset position";
  reset.onclick = () => save(initial);
  panel.querySelector("#cardMode")!.parentElement!.after(row, reset);
}
export function movable(box: HTMLElement, pin: () => void) {
  const abort = new AbortController(),
    opts = { signal: abort.signal };
  let drag:
    | {
        id: number;
        x: number;
        y: number;
        left: number;
        top: number;
        moved: boolean;
        handle: HTMLElement;
      }
    | undefined;
  // Coordinates are fractions of the available travel after subtracting card size.
  // Reflow and drawer changes never rewrite the user's original preference.
  function room() {
    const drawer = document.querySelector("aside")!,
      tools = document.querySelector(".tools")!.getBoundingClientRect();
    const right = drawer.hidden
      ? innerWidth
      : drawer.getBoundingClientRect().left;
    const x = right > 650 && tools.width ? tools.right + 10 : 8;
    const y = Math.min(
      innerHeight * 0.28,
      document.querySelector(".searchbar")!.getBoundingClientRect().bottom + 16,
    );
    const width = Math.max(0, right - x - 8),
      height = Math.max(0, innerHeight - y - Math.min(78, innerHeight * 0.17));
    box.style.visibility = width < 100 || height < 60 ? "hidden" : "";
    box.style.maxWidth = Math.min(480, width) + "px";
    box.style.maxHeight = Math.min(innerHeight * 0.5, height) + "px";
    const b = box.getBoundingClientRect();
    return {
      x,
      y,
      dx: Math.max(0, width - b.width),
      dy: Math.max(0, height - b.height),
      b,
    };
  }
  function place(left?: number, top?: number) {
    const pref = read(),
      select = document.querySelector<HTMLSelectElement>("#placement");
    if (select) select.value = pref.mode;
    if (box.hidden || !box.isConnected) return;
    const { x, y, dx, dy, b } = room(),
      i = anchors.indexOf(pref.mode);
    let u = i >= 0 ? (i % 3) / 2 : pref.x,
      v = i >= 0 ? Math.floor(i / 3) / 2 : pref.y;
    if (pref.mode === "Auto") {
      u = dx ? fraction((innerWidth / 2 - b.width / 2 - x) / dx) : 0;
      v = box.classList.contains("upper") ? 0 : 1;
    }
    if (left !== undefined && top !== undefined) {
      u = dx ? fraction((left - x) / dx) : 0;
      v = dy ? fraction((top - y) / dy) : 0;
    }
    box.style.left = x + dx * u + "px";
    box.style.top = y + dy * v + "px";
    return { v: 1 as const, mode: "Custom", x: u, y: v };
  }
  function cancel() {
    const d = drag;
    drag = undefined;
    if (d?.handle.hasPointerCapture(d.id)) d.handle.releasePointerCapture(d.id);
  }
  function sync() {
    cancel();
    place();
  }
  addEventListener(
    "storage",
    (e) => {
      if (e.key === key || !e.key) sync();
    },
    opts,
  );
  addEventListener("placementchange", sync, opts);
  addEventListener("resize", sync, opts);
  addEventListener("blur", sync, opts);
  const observer = new ResizeObserver(() => {
    if (!drag) place();
  });
  observer.observe(box);
  // The graph is created before the drawer contents but after its shell.
  observer.observe(document.querySelector("aside")!);
  function attach(header: HTMLElement) {
    cancel();
    const handle = document.createElement("button");
    handle.type = "button";
    handle.id = "grip";
    handle.textContent = "⠿";
    handle.title = "Move preview · Arrow keys adjust · Home resets";
    handle.setAttribute("aria-label", handle.title);
    header.prepend(handle);
    handle.onpointerdown = (e) => {
      if (e.button || !e.isPrimary) return;
      const b = box.getBoundingClientRect();
      handle.setPointerCapture(e.pointerId);
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        left: b.left,
        top: b.top,
        moved: false,
        handle,
      };
    };
    handle.onpointermove = (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const x = e.clientX - drag.x,
        y = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(x, y) < 6) return;
      drag.moved = true;
      pin();
      place(drag.left + x, drag.top + y);
    };
    handle.onpointerup = (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const d = drag;
      cancel();
      if (d.moved) {
        const p = place(d.left + e.clientX - d.x, d.top + e.clientY - d.y);
        if (p) save(p);
      }
    };
    handle.onlostpointercapture = () => {
      if (drag?.handle === handle) sync();
    };
    handle.onkeydown = (e) => {
      if (e.key === "Home") {
        e.preventDefault();
        save(initial);
        return;
      }
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key))
        return;
      e.preventDefault();
      pin();
      const step = e.shiftKey ? 48 : 12,
        b = box.getBoundingClientRect();
      const p = place(
        b.left +
          step *
            (Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft")),
        b.top +
          step * (Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp")),
      );
      if (p) save(p);
    };
    place();
  }
  return {
    attach,
    cancel,
    busy: () => !!drag,
    dispose() {
      cancel();
      observer.disconnect();
      abort.abort();
    },
  };
}

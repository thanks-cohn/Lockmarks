import { saved } from "./calendar.ts";
import { placementSettings, movable } from "./placement.ts";
import { thumbnail, detach } from "./images.ts";
import { host, title, type Point } from "./layout.ts";
export const prefs = () => ({
  hover: localStorage.getItem("cardMode") !== "click",
  parents: localStorage.getItem("parents") === "true",
});
export function preferences(container: HTMLElement, apply: () => void) {
  container.insertAdjacentHTML(
    "afterbegin",
    `<h3>Graph previews</h3><label>Show detailed card<select id="cardMode"><option value="hover">On hover</option><option value="click">On click</option></select></label>
 <h3>Website view</h3><label class="switch"><input type="checkbox" id="parents"> Show parent hostnames</label>
 <small>Show all parent website names at once. Labels may overlap in crowded maps.</small>`,
  );
  const mode = container.querySelector<HTMLSelectElement>("#cardMode")!,
    parents = container.querySelector<HTMLInputElement>("#parents")!;
  placementSettings(container);
  mode.value = prefs().hover ? "hover" : "click";
  parents.checked = prefs().parents;
  mode.onchange = () => {
    localStorage.setItem("cardMode", mode.value);
    apply();
  };
  parents.onchange = () => {
    localStorage.setItem("parents", String(parents.checked));
    apply();
  };
}
function text(tag: string, value: string) {
  const n = document.createElement(tag);
  n.textContent = value;
  return n;
}
export function previews(box: HTMLElement, visit: (p: Point) => Promise<void>) {
  const hint = document.createElement("div");
  hint.className = "node-hint";
  hint.hidden = true;
  box.after(hint);
  let pending = 0,
    exit = 0,
    pinned = false,
    origin: SVGElement | undefined,
    restoring = false;
  const positioner = movable(box, () => {
    pinned = true;
    cancel();
  });
  function cancel() {
    clearTimeout(pending);
    clearTimeout(exit);
  }
  function clear(restore = false) {
    cancel();
    hint.hidden = true;
    hint.replaceChildren();
    box.hidden = true;
    positioner.cancel();
    detach();
    box.replaceChildren();
    pinned = false;
    const target = origin;
    origin = undefined;
    if (restore && target?.isConnected) {
      restoring = true;
      target.focus({ preventScroll: true });
      restoring = false;
    }
  }
  function leave() {
    cancel();
    hint.hidden = true;
    hint.replaceChildren();
    if (!pinned && !positioner.busy())
      exit = window.setTimeout(() => {
        if (!box.matches(":hover,:focus-within")) clear();
      }, 390);
  }
  function position(node: SVGElement) {
    const n = node.getBoundingClientRect(),
      r = hint.getBoundingClientRect(),
      x = n.x + n.width / 2,
      y = n.y + n.height / 2;
    const edge =
      document.querySelector("aside:not([hidden])")?.getBoundingClientRect()
        .left || innerWidth;
    hint.style.left =
      Math.max(
        8,
        Math.min(
          edge - r.width - 8,
          x + 18 + r.width < edge ? x + 18 : x - 18 - r.width,
        ),
      ) + "px";
    hint.style.top =
      Math.max(
        8,
        Math.min(
          innerHeight - r.height - 8,
          y + 15 + r.height < innerHeight ? y + 15 : y - 15 - r.height,
        ),
      ) + "px";
  }
  function card(p: Point, node: SVGElement, pin: boolean, keyboard = false) {
    cancel();
    if (!node.isConnected || !box.isConnected) return;
    pinned = pin;
    origin = keyboard ? node : undefined;
    box.hidden = false;
    const info = document.createElement("div");
    info.className = "info";
    const header = document.createElement("header"),
      close = text("button", "×");
    close.id = "dismiss";
    close.setAttribute("aria-label", "Dismiss preview");
    close.onclick = () => clear(true);
    header.append(text("b", title(p)), close);
    const chips = document.createElement("div");
    chips.className = "tagstrip";
    for (const tag of p.tags) chips.append(text("span", "#" + tag));
    const button = text("button", "Open ↗");
    button.id = "visit";
    button.onclick = () =>
      button.isConnected &&
      void visit(p).catch(() => (button.textContent = "Unavailable"));
    info.append(
      header,
      text("p", p.url),
      text("small", host(p) + " · " + (p.path || "Unfiled")),
      chips,
      text(
        "small",
        (p.private ? "Layer 2 · Private" : "Layer 1 · Chrome") +
          " · " +
          saved(p.date),
      ),
      button,
    );
    box.replaceChildren(info);
    thumbnail(p, box);
    const r = node.getBoundingClientRect();
    box.classList.toggle("upper", r.top > innerHeight * 0.55);
    positioner.attach(header);
    if (keyboard) button.focus({ preventScroll: true });
  }
  function enter(p: Point, node: SVGElement) {
    if (restoring || document.querySelector(".rowmenu,dialog[open],#context"))
      return;
    cancel();
    hint.replaceChildren(text("b", title(p)), text("span", p.url));
    hint.hidden = false;
    position(node);
    if (!pinned && prefs().hover && !box.matches(":focus-within"))
      pending = window.setTimeout(() => card(p, node, false), 150);
  }
  box.onpointerenter = cancel;
  box.addEventListener("focusin", cancel);
  box.onpointerleave = leave;
  box.addEventListener("focusout", () => {
    if (!pinned) leave();
  });
  return {
    enter,
    leave,
    clear,
    card,
    interrupt() {
      leave();
      if (!pinned) clear();
    },
    dispose() {
      clear();
      hint.remove();
      positioner.dispose();
    },
  };
}

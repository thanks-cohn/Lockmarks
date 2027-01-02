import {
  queryFor,
  escapeSegment,
  segments,
  hostname,
  locked,
  type RecordView,
} from "./search.ts";
import { norm } from "./model.ts";

// The input string is the only editable state. A chip edits the same text as typing.
export function filters(
  input: HTMLInputElement,
  points: RecordView[],
  open: boolean,
  signal: AbortSignal,
  apply: () => void,
) {
  const live = input.id === "query",
    bar = input.parentElement!,
    id = input.id;
  const make = (tag: string, cls: string) => {
    const el = document.createElement(tag);
    el.className = cls;
    return el;
  };
  const panel = make("div", "filterPanel"),
    chips = make("div", "tokens"),
    list = make("div", "options"),
    error = make("div", "searchError");
  error.setAttribute("role", "status");
  const tray = make("div", "tray");
  panel.hidden = true;
  const button = (label: string, fn: () => void) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.onclick = fn;
    return b;
  };
  const toggle = button("Filters", () => {
    panel.hidden = !panel.hidden;
    hideList();
    toggle.setAttribute("aria-expanded", String(!panel.hidden));
  });
  toggle.id = id + "Filters";
  bar.append(toggle);
  bar.after(tray);
  if (live) bar.append(tray);
  tray.append(chips, error, panel, list);
  const opts = { signal };
  let index = -1,
    composing = false;
  function hideList() {
    index = -1;
    list.replaceChildren();
    input.removeAttribute("aria-activedescendant");
  }
  function hide() {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    hideList();
  }
  function update(s: string, submit = false) {
    if (signal.aborted) return;
    input.value = s;
    hide();
    input.focus({ preventScroll: true });
    if (live || submit) apply();
    draw(!submit);
  }
  function append(s: string) {
    update((input.value.trim() + " " + s).trimStart());
  }
  const pills = make("div", "pills");
  panel.append(pills);
  const history = make("div", "period");
  history.hidden = true;
  for (const label of [
    "All",
    "Folder",
    "Website",
    "Tags",
    "Title",
    "URL",
    "History",
    "Layer 1",
    ...(open ? ["Layer 2"] : []),
  ]) {
    const b = button(label, () => {
      if (label === "History") {
        history.hidden = !history.hidden;
        return;
      }
      if (label === "All") return update("", true);
      append(
        label.startsWith("Layer")
          ? "layer:" + label.at(-1) + " "
          : label === "Tags"
            ? "tag:"
            : label.toLowerCase() + ":",
      );
    });
    pills.append(b);
  }
  for (const [label, value] of [
    ["Today", "today"],
    ["Yesterday", "yesterday"],
    ["7 days", "last7days"],
    ["30 days", "last30days"],
  ])
    history.append(button(label, () => append("date:" + value + " ")));
  const dates = ["From", "Through"].map((label) => {
    const l = document.createElement("label");
    l.textContent = label;
    const el = document.createElement("input");
    el.type = "date";
    l.append(el);
    history.append(l);
    return el;
  });
  history.append(
    button("Use dates", () => {
      const [a, b] = dates.map((el) => el.value);
      if (a || b)
        append((a ? "after:" + a + " " : "") + (b ? "before:" + b + " " : ""));
    }),
  );
  const help = document.createElement("details");
  help.innerHTML =
    '<summary>Search help</summary>Combine terms with spaces. Quote phrases. From and Through include both saved days. Use minus to exclude. Press Enter in the drawer to apply.<p>folder:"Web Development" React<br>tag:music -website:example.org<br>date:2024-03 has:folder<br>is:untagged -title:old<br>has:tag is:unfiled</p>';
  panel.append(history, help);
  function draw(suggest: boolean) {
    if (signal.aborted) return;
    hideList();
    chips.replaceChildren();
    const result = queryFor(input.value, open);
    error.textContent = result.error;
    input.setAttribute("aria-invalid", String(!!result.error));
    for (const [i, c] of result.clauses.entries()) {
      if (!c.field) continue;
      const label = c.raw
        .replace(/^after:/i, "From ")
        .replace(/^before:/i, "Through ");
      const b = button(label + " ×", () =>
        update(
          result.clauses
            .filter((_, j) => i !== j)
            .map((x) => x.raw)
            .join(" "),
        ),
      );
      b.title = "Remove " + label;
      chips.append(b);
    }
    if (input.value) chips.prepend(button("Clear all", () => update("", true)));
    if (!suggest || result.error === locked) return;
    const m = /(?:^|\s)-?(folder|tags?|website):("[^"]*|[^\s"]*)$/i.exec(
      input.value,
    );
    if (!m) return;
    const field = m[1].toLowerCase(),
      partial = norm(m[2].replace(/^"/, ""));
    const options = new Set<string>();
    for (const p of points) {
      if (p.private && !open) continue;
      const parts = segments(p)?.map(escapeSegment) || [];
      const items =
        field === "website"
          ? [hostname(p)]
          : field === "folder"
            ? [
                ...parts,
                ...parts.map((_, i) => parts.slice(0, i + 1).join(" / ")),
              ]
            : p.tags;
      for (const v of items) if (v && norm(v).includes(partial)) options.add(v);
    }
    for (const v of [...options].sort().slice(0, 12)) {
      const b = button(v, () =>
        update(
          input.value.slice(0, input.value.length - m[2].length) +
            JSON.stringify(v) +
            " ",
        ),
      );
      b.id = id + "Option" + list.children.length;
      list.append(b);
    }
  }
  input.addEventListener("compositionstart", () => (composing = true), opts);
  input.addEventListener(
    "compositionend",
    () => {
      composing = false;
      hide();
      draw(true);
      if (live) apply();
    },
    opts,
  );
  input.addEventListener(
    "input",
    () => {
      if (!composing) {
        hide();
        draw(true);
        if (live) apply();
      }
    },
    opts,
  );
  input.addEventListener(
    "keydown",
    (e) => {
      if (composing || e.isComposing) return;
      const a = Array.from(list.querySelectorAll("button"));
      if (e.key === "Escape" && (a.length || !panel.hidden)) {
        e.preventDefault();
        e.stopPropagation();
        hide();
      }
      if (a.length && ["ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        index =
          (index +
            (e.key === "ArrowDown" ? 1 : index < 0 ? 0 : -1) +
            a.length) %
          a.length;
        a.forEach((b, i) => b.classList.toggle("active", i === index));
        input.setAttribute("aria-activedescendant", a[index].id);
        a[index].scrollIntoView({ block: "nearest" });
      }
      if (e.key === "Enter" && a.length) {
        if (index >= 0) {
          e.preventDefault();
          e.stopPropagation();
          a[index].click();
        } else hideList();
      }
    },
    opts,
  );
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!tray.contains(e.target as Node) && !bar.contains(e.target as Node))
        hide();
    },
    opts,
  );
  tray.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        hide();
        input.focus();
      }
    },
    opts,
  );
  signal.addEventListener(
    "abort",
    () => {
      toggle.remove();
      tray.remove();
    },
    { once: true },
  );
  draw(false);
  return () => {
    hide();
    draw(false);
  };
}

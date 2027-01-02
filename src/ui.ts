import {
  motionControl,
  chooser,
  modes,
  preferences as graphPrefs,
} from "./graphPrefs.ts";
import { saved } from "./calendar.ts";
import { filters } from "./filters.ts";
import { queryFor } from "./search.ts";
import { mount, shutdown, imageSettings, completion } from "./images.ts";
import { preferences } from "./preview.ts";
import { native, verify, safe } from "./native.ts";
import { read, commit, serial } from "./store.ts";
import { verifier, matches, type Gate } from "./password.ts";
import {
  Session,
  same,
  different,
  tier,
  vault,
  changeTier,
  syncOrdinary,
} from "./service.ts";
import { split, rename, remove, type Entry } from "./model.ts";
import type { Link } from "./native.ts";
import { graph } from "./graph.ts";
import { alphabet, key, host, title, type Point } from "./layout.ts";
import { limit } from "./crypto.ts";
import { bookmarks } from "./import.ts";
const main = document.querySelector("main")!;
const $ = (id: string) => document.getElementById(id) as HTMLInputElement;
const value = (id: string) => $(id).value;
const esc = (s: unknown) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const option = (id: string, text: string) =>
  `<option value="${esc(id)}">${esc(text)}</option>`;
function message(s: string) {
  if (!$("status")) return;
  $("status").textContent = s;
}
function run(fn: () => Promise<unknown>) {
  return () => {
    const token = generation;
    return fn().catch((e) => {
      if (token === generation) message(e.message);
    });
  };
}
const brand = "<strong>LockMarks<span>!</span></strong>";
async function capture() {
  const key = location.hash.slice(1);
  if (key) {
    const data = (await chrome.storage.session.get(key))[
      key
    ] as chrome.tabs.Tab;
    await chrome.storage.session.remove(key);
    return data;
  }
  return (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
}
let generation = 0,
  gate: Gate | undefined;
const channel = new BroadcastChannel("locks");
function lockPage() {
  wipe();
  gate = undefined;
  main.replaceChildren();
  location.reload();
}
let timer: number,
  deadline = Infinity;
function checkIdle() {
  if (Date.now() >= deadline) lockPage();
}
document.addEventListener("visibilitychange", checkIdle);
addEventListener("focus", checkIdle);
function activity() {
  if (Date.now() >= deadline) return lockPage();
  deadline = Date.now() + 300000;
  clearTimeout(timer);
  timer = window.setTimeout(lockPage, 300000);
}
for (const ev of ["pointerdown", "keydown", "wheel"])
  addEventListener(ev, activity);
addEventListener("pagehide", () => {
  wipe();
  gate = undefined;
});
addEventListener("pageshow", (e) => {
  if (e.persisted) lockPage();
});
channel.onmessage = (e) => {
  if (DEV && e.data === "tier") run(resetTier)();
  else if (e.data === "page") {
    if (!mini) lockPage();
    else if (session.open || $("second")) run(closePrivate)();
  } else if (e.data === "private" && (session.open || $("second")))
    run(closePrivate)();
};
const password = (id: string, text: string) =>
  `<label>${text}<input type="password" autocomplete="off" id="${id}" maxlength="1024" required></label>`;
async function start() {
  const token = generation,
    stored = await read<Gate>("gate");
  guard(token);
  main.innerHTML = `<form class="card">${brand}<h2>${stored ? "Open your map" : "Set up your map"}</h2>
 <p>This page lock is for casual privacy. Chrome bookmarks, sync and local tags stay visible. Password 2 protects the private vault.</p>
 ${password("p", "Password 1")}${stored ? "" : password("again", "Confirm Password 1")}
 <p>Forgot it? Back up private data from the toolbar before reinstalling. Reinstall can erase the vault and tags.</p>
 <footer><output id="status"></output><button class="primary">${stored ? "Unlock" : "Create"}</button></footer></form>`;
  $("p").focus();
  document.forms[0].onsubmit = (e) => {
    e.preventDefault();
    const token = generation,
      p = value("p"),
      again = stored ? "" : value("again");
    document.forms[0].reset();
    run(async () => {
      message("Checking…");
      const result = await serial(async () => {
        if (stored) {
          if (!(await matches(p, stored))) throw Error("Incorrect Password 1.");
          if (JSON.stringify(stored) !== JSON.stringify(await read("gate")))
            throw Error("Reload this page.");
          return stored;
        }
        if (p !== again) throw Error("Passwords differ.");
        await different(p);
        const g = await verifier(p);
        await commit("gate", undefined, g, () => guard(token));
        return g;
      });
      guard(token);
      gate = result;
      activity();
      await home();
    })();
  };
}
function guard(token: number) {
  if (token !== generation) throw Error("Locked.");
}
const mini = document.body.className === "popup";
const session = new Session(() => mini || !!gate);
type View = Awaited<ReturnType<Session["view"]>>;
let tab: chrome.tabs.Tab,
  layer = false,
  paint = 0;
function click(id: string, fn: () => Promise<unknown>) {
  const b = $(id),
    bound = generation;
  if (b)
    b.onclick = run(async () => {
      if (
        b.disabled ||
        !b.isConnected ||
        bound !== generation ||
        (!mini && !gate)
      )
        return;
      b.disabled = true;
      try {
        await fn();
      } finally {
        b.disabled = false;
      }
    });
}
function form(id: string, fn: () => Promise<unknown>) {
  const form = $(id),
    bound = generation;
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!form.isConnected || bound !== generation || (!mini && !gate)) return;
    const b = $(id).querySelector("button.primary") as HTMLButtonElement;
    if (b.disabled) return;
    b.disabled = true;
    message("Working…");
    run(async () => {
      try {
        await fn();
      } finally {
        b.disabled = false;
      }
    })();
  };
}
const btn = (id: string, text: string) =>
  `<button type="button" id="${id}">${text}</button>`;
const folders = (v: View) =>
  v.folders.map((f) => option(f.id, f.path)).join("");
function wipe(privateOnly = false) {
  shutdown(privateOnly);
  cleanup();
  controller?.dispose();
  controller = undefined;
  session.lock();
  generation++;
  paint++;
  layer = false;
  main.replaceChildren();
}
async function closePrivate() {
  wipe(true);
  session.plus = await tier();
  await refresh();
}
async function refresh(note = "") {
  const token = generation;
  if (mini) await popup();
  else if (gate) await home();
  if (note && token === generation) message(note);
}
async function auth(after?: () => Promise<void>) {
  const token = generation,
    exists = !!(await vault());
  guard(token);
  $("panel").innerHTML =
    `<form id="privateForm"><h3>${exists ? "Unlock" : "Create"} private vault</h3>
 ${password("second", "Password 2")}${exists ? "" : password("repeat", "Confirm Password 2")}
 <p>Use a different password. There is no reset. Back up before uninstalling or changing profiles.</p>
 <footer>${btn("cancel", "Cancel")}<button class="primary">${exists ? "Unlock" : "Create"}</button></footer></form>`;
  if (!exists) {
    $("panel").insertAdjacentHTML(
      "beforeend",
      btn("restore", "Restore encrypted backup"),
    );
    click("restore", () => restoreForm(false));
  }
  $("second").focus();
  click("cancel", closePrivate);
  form("privateForm", async () => {
    const p = value("second");
    if (!exists && p !== value("repeat")) throw Error("Passwords differ.");
    ($("privateForm") as unknown as HTMLFormElement).reset();
    await session.authenticate(p, !exists);
    guard(token);
    activity();
    await refresh(mini ? "Private vault open." : "");
    guard(token);
    await after?.();
  });
}
function tagField(rows: Entry[]) {
  return `<label>Tags<input id="tags" autocomplete="off" placeholder="Work, reading, ideas"></label><div class="chips">${[
    ...new Set(rows.flatMap((r) => r.tags)),
  ]
    .sort()
    .slice(0, 15)
    .map((t) => `<button type="button">${esc(t)}</button>`)
    .join("")}</div>`;
}
function chips() {
  document.querySelectorAll<HTMLButtonElement>(".chips button").forEach(
    (b) =>
      (b.onclick = () => {
        $("tags").value = split(value("tags") + "," + b.textContent).join(", ");
      }),
  );
}
function privateFolder(rows: Entry[]) {
  return `<label>Private folder<input id="folder" list="paths" value="Private" required autocomplete="off"></label><datalist id="paths">${[...new Set(rows.map((r) => r.path))].map((p) => option(p, p)).join("")}</datalist>`;
}
async function popup() {
  const version = ++paint;
  const v = await session.view();
  if (version !== paint) return;
  main.innerHTML = `<header>${brand}${btn("graph", "Open Graph ↗")}</header><div class="layers">${btn("ordinary", "Layer 1 · Chrome")}${btn("private", "Layer 2 · Private")}</div><section id="panel"></section><output id="status"></output>`;
  $("graph").onclick = () =>
    chrome.tabs.create({ url: chrome.runtime.getURL("page.html") });
  $(layer ? "private" : "ordinary").className = "active";
  click("ordinary", closePrivate);
  click("private", async () => {
    wipe();
    layer = true;
    await popup();
  });
  if (layer && !session.open) return auth();
  let url = "";
  try {
    url = safe(tab?.url || "");
  } catch {}
  const rows = layer ? v.secret : v.normal;
  const matches = rows.filter(
    (r) =>
      r.url === url && (layer || !v.rows.find((x) => x.id === r.id)?.readonly),
  );
  const originals = v.rows.filter((r) => r.url === url);
  const choices = (r: Entry | Link) =>
    option(r.id, r.path + " / " + r.title + " · " + r.id);
  $("panel").innerHTML =
    `${layer ? btn("close", "Lock Private") + btn("backup", "Back up vault") : ""}
 <form id="quick"><label>Title<input id="title" autocomplete="off" required value="${esc(tab?.title || url)}"></label>
 <div class="muted" title="${esc(url)}">${esc(url || "Open an HTTP(S) page to save.")}</div>
 <label ${matches.length ? "" : "hidden"}>Save as<select id="match">${option("", "New bookmark") + matches.map(choices).join("")}</select></label>
 ${layer ? privateFolder(rows) : '<label>Folder<select id="folder" required>' + folders(v) + "</select></label>"}
 ${tagField(rows)}
 <footer><small>${layer ? "Encrypted on this device" : "Native Chrome bookmark"}</small><button class="primary" ${url ? "" : "disabled"}>${layer && originals.length ? "Save private copy" : "Save"}</button></footer></form>
 ${
   layer && originals.length
     ? `<hr><p>Saving a copy leaves ordinary copies visible.</p><select id="source" aria-label="Chrome source">${
         option("", "Choose Chrome source") +
         originals
           .filter((r) => !r.readonly)
           .map(choices)
           .join("")
       }</select>${btn("move", "Move selected Chrome bookmark")}`
     : ""
 }`;
  click("close", closePrivate);
  click("backup", downloadVault);
  chips();
  const selected = () => matches.find((r) => r.id === value("match"));
  $("match").onchange = () => {
    const r = selected();
    $("title").value = r?.title || tab?.title || url;
    $("tags").value = r?.tags.join(", ") || "";
    $("folder").value = layer
      ? r?.path || "Private"
      : v.rows.find((x) => x.id === r?.id)?.parent || v.folders[0]?.id || "";
  };
  form("quick", async () => {
    const id = selected()?.id;
    const token = generation;
    await session.save(
      layer,
      [
        {
          url,
          title: value("title"),
          date: Date.now(),
          tags: split(value("tags")),
          path: value("folder"),
        },
      ],
      value("folder"),
      id,
      v.rows.find((x) => x.id === id),
    );
    guard(token);
    await refresh(
      layer ? "Saved privately. Back up your vault." : "Saved in Chrome.",
    );
  });
  click("move", () => inbound(v, [value("source")]));
}
async function inbound(v: View, ids: string[]) {
  const rows = v.rows.filter((r) => ids.includes(r.id));
  if (!rows.length || rows.some((r) => r.readonly))
    throw Error("Select writable Chrome bookmarks.");
  const duplicates = rows.filter((r) =>
    v.secret.some((s) => s.url === r.url),
  ).length;
  if (
    !confirm(
      `Move ${rows.length} to Layer 2? ${duplicates} already match private URLs. Separate copies will be kept.\n${rows.map((r) => r.path + " / " + r.title + " #" + r.id).join("\n")}\nChrome removals may sync. Other copies, history and exports can remain. Uninstall can erase your private vault. Back up immediately.`,
    )
  )
    return;
  const token = generation;
  const removed = await session.moveIn(rows);
  guard(token);
  await refresh(
    `Verified ${rows.length} private copies. ${removed} Chrome removals confirmed. ${rows.length - removed} pending. Review other copies and back up now.`,
  );
}
function recovery(v: View) {
  return v.pending
    .map(
      (
        j,
        i,
      ) => `<article>Pending ${j.reverse ? "return to Chrome" : "move to private"} · ${esc(j.source.path + " / " + j.source.title)} · ${esc(j.source.id || "check Chrome")}
 ${
   !j.source.id
     ? `<select aria-label="Match destination" id="pick${i}">${
         option("", "Select verified destination") +
         v.rows
           .filter(
             (r) =>
               r.parent === j.source.parent &&
               r.url === j.source.url &&
               r.title === j.source.title,
           )
           .map((r) => option(r.id, r.path + " #" + r.id))
           .join("")
       }</select>`
     : ""
 }
 ${btn("retry" + i, "Finish transfer")}${btn("keep" + i, "Keep existing copies")}</article>`,
    )
    .join("");
}
let mode = graphPrefs().mode,
  controller: ReturnType<typeof graph> | undefined;
let cleanup = () => {};
async function openBookmark(p: Point) {
  const token = generation,
    current = await session.view();
  guard(token);
  const row = (p.private ? current.secret : current.normal).find(
    (x) => x.id === p.id,
  );
  if (row && row.url === p.url)
    await chrome.tabs.create({ url: safe(row.url) });
}
async function review(
  name: string,
  rows: Point[],
  matching = false,
  scope?: () => string,
  expected = scope?.(),
): Promise<void> {
  const token = generation;
  if (!rows.length) throw Error("Select bookmarks.");
  if (name === "move" && !session.open)
    return auth(() => review(name, rows, matching, scope, expected));
  const v = await session.view();
  guard(token);
  const checkScope = (snapshot: View) => {
    if (scope && expected !== scope())
      throw Error("Search changed. Review again.");
    const query = queryFor(expected || "", session.open);
    // A changed matching population requires a new proposal, even if all
    // originally selected records survived. Never silently expand the batch.
    if (matching) {
      for (const priv of new Set(rows.map((r) => r.private))) {
        const ids = (view: View) =>
          (priv ? view.secret : view.normal)
            .filter((r) => query.matches({ ...r, private: priv }))
            .map((r) => r.id)
            .sort();
        if (JSON.stringify(ids(v)) !== JSON.stringify(ids(snapshot)))
          throw Error("Search changed. Review again.");
      }
    }
    for (const r of rows) {
      const current = (r.private ? snapshot.secret : snapshot.normal).find(
        (x) => x.id === r.id,
      );
      if (
        !current ||
        !same(r, current) ||
        !query.matches({ ...current, private: r.private })
      )
        throw Error("Selection changed. Review again.");
    }
  };
  checkScope(v);
  const out = rows[0].private,
    move = name === "move",
    tags = name === "tags",
    view = name === "view";
  const dialog = document.createElement("dialog");
  dialog.id = "review";
  dialog.innerHTML = `<h3>${move ? (out ? "Layer 2 → Layer 1" : "Layer 1 → Layer 2") : tags ? "Assign tags" : "Group members"} · <span id="reviewCount"></span>${matching ? " matching" : ""}</h3>
 ${move ? (out ? "Chrome bookmarks are visible and may sync. Chrome sets a new creation date. Verify each destination." : "Removing Chrome copies may sync. Private storage is local. Back up immediately. Equal URLs remain separate.") : ""}
 <div id="members"></div>
 ${tags ? '<label>Add tags<input id="batchTags" placeholder="Comma separated"></label>' : ""}
 <p role="alert" id="problem"></p><footer>${btn("abortReview", view ? "Close" : "Cancel")}${view ? "" : btn("confirmReview", tags ? "Apply tags" : "Confirm move")}</footer>`;
  main.append(dialog);
  const checks = rows.map((r) => {
    const label = document.createElement("label"),
      check = document.createElement("input");
    check.type = "checkbox";
    check.checked = true;
    if (!view) label.append(check);
    const info = document.createElement("span");
    info.textContent =
      (r.private ? "Private" : "Chrome") +
      " · " +
      title(r) +
      " · " +
      r.path +
      " · " +
      r.url +
      " " +
      r.tags.map((t) => "#" + t).join(" ");
    label.append(info);
    $("members").append(label);
    const picker = document.createElement("select");
    if (move && out) {
      picker.setAttribute("aria-label", "Destination for " + title(r));
      picker.innerHTML =
        '<option value="">Choose a writable Chrome folder</option>' +
        folders(v);
      const found = v.folders.filter((f) => f.path === r.path);
      if (found.length === 1) picker.value = found[0].id;
      $("members").append(picker);
    }
    check.onchange = count;
    return { check, r, picker };
  });
  function count() {
    const n = checks.filter((x) => x.check.checked).length;
    $("reviewCount").textContent = String(n);
    if (!view) $("confirmReview").disabled = !n;
  }
  count();
  dialog.onclose = () => dialog.remove();
  $("abortReview").onclick = () => dialog.close();
  dialog.showModal();
  click("confirmReview", async () => {
    const items = checks.filter((x) => x.check.checked),
      selected = items.map((x) => x.r);
    $("abortReview").disabled = true;
    dialog.oncancel = (e) => e.preventDefault();
    let note = "";
    try {
      checkScope(await session.view());
      guard(token);
      if (tags) {
        await session.assign(selected, split(value("batchTags")));
        note = "Tags assigned to " + items.length + ".";
      } else if (out) {
        const result = await session.moveOutBatch(
          items.map(({ r, picker }) => {
            const f = v.folders.find((x) => x.id === picker.value);
            if (!f) throw Error("Choose each destination.");
            return { id: r.id, folder: f.id, path: f.path, expected: r };
          }),
        );
        note =
          result.completed +
          " completed · " +
          result.unchanged +
          " unchanged · " +
          result.unresolved +
          " unresolved.";
      } else {
        const sources = selected.map((r) => v.rows.find((x) => x.id === r.id)!);
        const n = await session.moveIn(sources, selected);
        note =
          n +
          " Chrome removals confirmed · 0 unchanged · " +
          (items.length - n) +
          " unresolved. Back up now.";
      }
    } catch (e) {
      guard(token);
      dialog.oncancel = null;
      $("abortReview").disabled = false;
      $("problem").textContent = (e as Error).message;
      return;
    }
    guard(token);
    dialog.close();
    await refresh(note);
  });
}

async function home() {
  if (!gate) return;
  const version = ++paint;
  await syncOrdinary(session);
  if (version !== paint) return;
  const v = await session.view();
  if (version !== paint || !gate) return;
  mount(session, v.normal, v.secret);
  const points: Point[] = [...v.normal, ...v.secret].map((r, index) => ({
    ...r,
    index,
    private: index >= v.normal.length,
  }));
  mode = graphPrefs().mode;
  if (!controller) {
    main.innerHTML = `<div id="map"></div><div id="chartInfo"></div><dialog id="layouts"></dialog>
 <nav class="tools"><header>${brand}${btn("settings", "⚙︎")}</header><div class="stack"><small>Layout</small><button id="layoutPicker" aria-label="Choose layout"></button><small>Group by</small>
 ${modes.map((m, i) => btn(m, "<span>" + ["◎", "♯", "◷", "▱"][i] + "</span>" + m)).join("")}
 ${btn("Days / months", "Days / months")}<hr>${btn("bookmarks", "<span>☷</span>Bookmarks")}${btn("unlock", "Unlock Private")}${btn("lock", "Lock Page")}</div></nav>
 ${btn("compact", "☰ Menu")}
 <div class="searchbar"><span aria-hidden="true">⌕</span><input type="search" id="query" aria-label="Search map" placeholder="Search your map or #tags" autocomplete="off"></div>
 <div id="navigation">${["−", "+", "Fit", "Reset"].map((m) => btn(m, m)).join("")}</div>
 <section id="preview" hidden></section><aside id="drawer" hidden></aside>`;
    $("settings").setAttribute("aria-label", "Settings");
    controller = graph($("map"), mode, openBookmark);
  }
  cleanup();
  const abort = new AbortController();
  cleanup = () => abort.abort();
  const drawer = $("drawer"),
    nav = document.querySelector(".tools")!;
  const wasOpen = !drawer.hidden;
  drawer.innerHTML = `<header><b>Bookmarks</b>${btn("manage", "Manage")}<button id="closeDrawer" aria-label="Close drawer">×</button></header>
 <form id="find"><input id="draft" placeholder="Search bookmarks or #tags" aria-label="Search bookmarks" autocomplete="off" type="search"><button aria-label="Search drawer">Search</button></form>
 <div id="results"></div><output id="status"></output><section id="panel"></section>
 <div id="bulk" hidden><b id="count"></b>${btn("move", "Move selected to Layer 2")}</div>
 <div id="list"></div>`;
  let opener = "bookmarks",
    managing = false,
    composing = false,
    submitted = "";
  let expanded = new Set<string>(),
    before: { groups: Set<string>; scroll: number } | undefined;
  const selected = new Set<string>(),
    list = $("list");
  function show(id: string) {
    opener = id;
    drawer.hidden = false;
    nav.classList.remove("visible");
    if (innerWidth > 760) controller?.drawer();
    else controller?.dismiss();
    controller?.resize();
    $("closeDrawer").focus();
  }
  function dismissMenu() {
    const menu = document.querySelector<HTMLElement>(".rowmenu");
    if (!menu) return false;
    menu.parentElement
      ?.querySelector("button.more")
      ?.dispatchEvent(new Event("restorefocus"));
    menu.remove();
    return true;
  }
  function close() {
    dismissMenu();
    drawer.hidden = true;
    managing = false;
    selected.clear();
    $("bulk").hidden = true;
    $("panel").replaceChildren();
    $("manage").textContent = "Manage";
    message("");
    renderList();
    controller?.resize();
    ($(opener).getClientRects().length ? $(opener) : $("compact")).focus();
  }
  $("closeDrawer").onclick = close;
  $("compact").onclick = () => {
    nav.classList.toggle("visible");
    controller?.resize();
  };
  $("bookmarks").onclick = () => {
    if (drawer.hidden) {
      show("bookmarks");
      $("draft").focus();
    } else close();
  };
  $("lock").onclick = () => {
    channel.postMessage("page");
    lockPage();
  };
  click("unlock", async () => {
    if (session.open) {
      channel.postMessage("private");
      await closePrivate();
    } else {
      show("unlock");
      await auth();
    }
  });
  $("unlock").textContent = session.open ? "Lock Private" : "Unlock Private";
  click("settings", async () => {
    show("settings");
    await settings();
  });
  function manage() {
    managing = !managing;
    $("manage").textContent = managing ? "Done" : "Manage";
    $("bulk").hidden = !managing;
    if (managing) {
      manager(v);
      $("done").onclick = manage;
    } else {
      selected.clear();
      $("panel").replaceChildren();
    }
    renderList();
  }
  $("manage").onclick = manage;
  click("move", () =>
    review(
      "move",
      points.filter((p) => !p.private && selected.has(p.id)),
      !!submitted,
      () => submitted,
    ),
  );
  function count() {
    $("count").textContent = selected.size + " selected";
    for (const id of ["move", "changeFolder", "removeMany"])
      if ($(id)) $(id).disabled = !selected.size;
  }
  function menu(p: Point, b: HTMLButtonElement) {
    controller?.dismiss();
    const current = b.parentElement!.querySelector(".rowmenu");
    dismissMenu();
    if (current) return;
    const i = p.index;
    const box = document.createElement("section");
    box.className = "rowmenu";
    box.innerHTML = `<b>${esc(title(p))}</b><p>${esc(p.url)}</p><small>${esc(p.path + " · " + saved(p.date) + " · " + p.tags.join(", "))}</small>
 <div id="actions${i}">${btn("open" + i, "Open ↗")}${p.private ? btn("back" + i, "Move back to Chrome") : btn("back" + i, "Move to Private") + "<small>Arrows change source folder order.</small>"}</div>`;
    b.parentElement!.append(box);
    actions(p, v);
    click("open" + i, () => openBookmark(p));
    click("back" + i, () => review("move", [p], !!submitted, () => submitted));
    $("open" + i).focus();
  }
  function renderList() {
    const compiled = queryFor(submitted, session.open);
    const rows = submitted ? points.filter(compiled.matches) : points;
    const groups = alphabet(rows);
    const visible = groups.flatMap(([letter, items]) =>
      expanded.has(letter) ? items : [],
    );
    const allowed = new Set(
      visible
        .filter((p) => !p.private && !v.rows[p.index].readonly)
        .map((p) => p.id),
    );
    for (const id of selected) if (!allowed.has(id)) selected.delete(id);
    count();
    $("results").innerHTML = submitted
      ? (compiled.error
          ? esc(compiled.error)
          : rows.length
            ? rows.length + " results"
            : "No bookmarks found. Try another search.") + btn("clear", "Clear")
      : "";
    if ($("clear"))
      $("clear").onclick = () => {
        $("draft").value = "";
        redrawDraft();
        submit();
      };
    list.innerHTML =
      groups
        .map(([letter, items]) => {
          const on = expanded.has(letter);
          return (
            `<button class="letter" data-letter="${esc(letter)}" aria-expanded="${on}"><span>${on ? "⌄" : "›"}</span>${esc(letter)}<small>${items.length}</small></button>` +
            (on
              ? items
                  .map(
                    (
                      p,
                    ) => `<article id="item${p.index}" data-record="${esc(key(p))}">
 ${managing && !p.private && !v.rows[p.index].readonly ? `<input aria-label="Select ${esc(title(p))}" type="checkbox" value="${esc(p.id)}" ${selected.has(p.id) ? "checked" : ""}>` : ""}
 <button class="summary" title="${esc(title(p))}"><span>${p.private ? "◉" : "◇"}</span><span>${esc(title(p))}<small>${esc(host(p))}</small></span></button><button class="more" aria-label="Actions for ${esc(title(p))}">•••</button></article>`,
                  )
                  .join("")
              : "")
          );
        })
        .join("") || '<p class="empty">No bookmarks to display.</p>';
    list.querySelectorAll<HTMLButtonElement>(".letter").forEach(
      (b, i) =>
        (b.onclick = () => {
          const letter = b.dataset.letter!;
          if (expanded.has(letter)) expanded.delete(letter);
          else expanded.add(letter);
          renderList();
          list
            .querySelectorAll<HTMLButtonElement>(".letter")
            [i].focus({ preventScroll: true });
        }),
    );
    for (const p of visible) {
      const row = $("item" + p.index),
        check = row.querySelector("input"),
        b = row.querySelector<HTMLButtonElement>(".more")!;
      if (check)
        check.onchange = () => {
          if (check.checked) selected.add(p.id);
          else selected.delete(p.id);
          count();
        };
      b.onclick = () => menu(p, b);
      b.addEventListener("restorefocus", () => b.focus());
      row.querySelector<HTMLButtonElement>(".summary")!.onclick = () =>
        menu(p, b);
    }
  }
  function submit() {
    if (composing) return;
    const q = value("draft").trim();
    if (q) {
      before ??= { groups: new Set(expanded), scroll: list.scrollTop };
      expanded = new Set(
        alphabet(points.filter(queryFor(q, session.open).matches)).map(
          ([l]) => l,
        ),
      );
    } else if (before) expanded = before.groups;
    submitted = q;
    renderList();
    if (q) list.scrollTop = 0;
    else if (before) {
      list.scrollTop = before.scroll;
      before = undefined;
    }
  }
  $("draft").addEventListener("compositionstart", () => (composing = true));
  $("draft").addEventListener("compositionend", () => (composing = false));
  $("draft").onkeydown = (e) => {
    if (e.key === "Enter" && (e.isComposing || composing)) e.preventDefault();
  };
  $("find").onsubmit = (e) => {
    e.preventDefault();
    submit();
  };
  document.addEventListener(
    "keydown",
    (e) => {
      if (
        document.querySelector("dialog[open]") ||
        e.key !== "Escape" ||
        e.isComposing
      )
        return;
      if (!$("preview").hidden) $("dismiss").click();
      else if (!dismissMenu()) {
        controller?.dismiss();
        if (!drawer.hidden) close();
        else nav.classList.remove("visible");
      }
    },
    { signal: abort.signal },
  );
  function buttons() {
    for (const m of modes) {
      $(m).classList.toggle("active", m === mode);
      $(m).setAttribute("aria-pressed", String(m === mode));
    }
    $("Days / months").hidden = mode !== "History";
  }
  const redrawQuery = filters(
    $("query"),
    points,
    session.open,
    abort.signal,
    () => controller?.search(value("query")),
  );
  const redrawDraft = filters(
    $("draft"),
    points,
    session.open,
    abort.signal,
    submit,
  );
  const saveGraph = chooser(abort.signal, (p) => {
    mode = p.mode;
    controller?.configure(p);
    buttons();
    nav.classList.remove("visible");
    controller?.resize();
  });
  for (const id of [...modes, "Days / months", "Fit", "Reset", "+", "−"])
    $(id).onclick = () => {
      if (modes.includes(id)) saveGraph({ mode: id });
      else if (id === "Days / months") saveGraph({ day: !graphPrefs().day });
      else {
        if (id === "Reset") {
          $("query").value = "";
          redrawQuery();
        }
        controller?.command(id);
      }
      buttons();
      nav.classList.remove("visible");
      controller?.resize();
    };
  buttons();
  renderList();
  if (session.open) {
    $("status").insertAdjacentHTML(
      "afterend",
      '<div class="vaultline"><span>● Private unlocked</span>' +
        btn("backup", "Back up vault") +
        "</div>" +
        (v.pending.length
          ? '<div class="recovery">' + recovery(v) + "</div>"
          : ""),
    );
    click("backup", downloadVault);
  }
  if (wasOpen) show("bookmarks");
  controller.update(
    points,
    (name, rows, matching) =>
      void run(async () => {
        if (abort.signal.aborted || !gate) return;
        if (name === "Open") return openBookmark(rows[0]);
        show("bookmarks");
        if (["move", "view", "tags"].includes(name))
          return review(name, rows, matching, () => value("query"));
        const r = rows[0],
          token = generation,
          current = await session.view();
        guard(token);
        const row = (r.private ? current.secret : current.normal).find(
          (x) => x.id === r.id,
        );
        if (!row || !same(r, row) || (!r.private && v.rows[r.index].readonly))
          throw Error("Unavailable or read-only.");
        if (name === "Edit") return editor(v, r.private, r);
        return changeRecord(name, r, v);
      })(),
    session.open,
  );

  v.pending.forEach((j, i) => {
    for (const keep of [true, false])
      click((keep ? "keep" : "retry") + i, async () => {
        if (
          !confirm(
            keep
              ? "Clear this pending operation and retain all existing copies?"
              : "Recheck destination and remove the verified source if still present?",
          )
        )
          return;
        await session.recover(
          j.id,
          keep,
          v.rows.find((r) => r.id === $("pick" + i)?.value),
        );
        await refresh("Transfer resolved.");
      });
  });
}
async function boot() {
  const captured = mini ? capture() : undefined;
  session.plus = await tier();
  if (mini) {
    tab = await captured!;
    await popup();
  } else await start();
}
main.innerHTML = brand + '<output id="status"></output>';
run(boot)();
async function downloadVault() {
  const token = generation,
    text = await session.backup();
  guard(token);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([text], { type: "application/octet-stream" }),
  );
  a.download =
    "LockMarks-" + new Date().toISOString().slice(0, 10) + ".lockmarks";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  message(
    "Download requested. Verify the file before uninstalling. Only private data is included.",
  );
}
async function settings() {
  const token = generation,
    exists = !!(await vault());
  guard(token);
  $("panel").innerHTML = `<h3>Settings · Backup &amp; Restore</h3>
 <p>Password 1 hides this page. Chrome still shows Layer 1. Password 2 unlocks your encrypted private vault locally. Both locks are available on Free and Plus. A future Google sign-in cannot unlock the vault.</p>
 <p>Encrypted backups include all private records, even hidden ones. Chrome bookmarks, ordinary tags and Password 1 stay outside. Uninstall may erase local data. Old files need their original password.</p>
 ${btn("restore", "Restore backup")} ${btn("change1", "Change Password 1")}
 ${session.open ? btn("change2", "Change Password 2") + btn("deleteVault", "Delete private vault") : "<p>Unlock Private to download, change Password 2 or delete.</p>"}
 <section id="credentials"></section>`;
  preferences($("panel"), () => controller?.preferencesChanged());
  motionControl($("panel"), (p) => controller?.configure(p));
  imageSettings($("panel"), auth);
  developer();
  click("restore", () => restoreForm(exists));
  for (const n of [1, 2])
    click("change" + n, async () => {
      $("credentials").innerHTML =
        `<form id="change">${password("old", "Current Password " + n)}${password("new", "New Password " + n)}${password("repeat", "Confirm new password")}<button class="primary">Change password</button></form>`;
      form("change", async () => {
        const old = value("old"),
          next = value("new");
        if (next !== value("repeat")) throw Error("Passwords differ.");
        if (n === 2) {
          await session.rotate(old, next);
          channel.postMessage("private");
        } else {
          const prev = gate!;
          await session.write(async (check) => {
            if (!(await matches(old, prev)))
              throw Error("Incorrect Password 1.");
            await different(next);
            const updated = await verifier(next);
            await commit("gate", prev, updated, check);
            check();
            gate = updated;
          });
          channel.postMessage("page");
        }
        await refresh(
          "Password updated. Old backups require their original password.",
        );
      });
    });
  click("deleteVault", async () => {
    $("credentials").innerHTML =
      `<form id="destroy">${password("old", "Password 2")}<button class="primary">Erase private data</button></form>`;
    form("destroy", async () => {
      if (
        !confirm(
          "Permanently delete ALL private data, including hidden overflow and pending operations? This cannot be undone.",
        )
      )
        return;
      await session.destroy(value("old"));
      channel.postMessage("private");
      await closePrivate();
    });
  });
}
async function restoreForm(exists: boolean) {
  $("panel").innerHTML =
    `<form id="restoreFile"><h3>Restore encrypted vault</h3>
 ${exists ? "<p>Back up before replacing all private records, including hidden records. The current Password 2 stays in use.</p>" : ""}
 <label>Backup file<input type="file" id="file" accept=".lockmarks" required></label>
 ${password("backupPassword", "Backup password")}
 ${exists ? password("current", "Current Password 2") : '<label>New Password 2 if needed to avoid reuse<input type="password" id="replacement" autocomplete="off"></label><label>Confirm new password<input type="password" id="confirmNew" autocomplete="off"></label>'}
 <footer>${btn("cancel", "Cancel")}<button class="primary">Restore</button></footer></form>`;
  click("cancel", () => refresh());
  form("restoreFile", async () => {
    const file = $("file").files![0],
      token = generation;
    if (!file || file.size > limit)
      throw Error("Choose a backup up to 32 MiB.");
    const next = exists ? "" : value("replacement");
    if (!exists && next !== value("confirmNew"))
      throw Error("Passwords differ.");
    if (
      exists &&
      !confirm(
        "Replace the entire vault including hidden items? Back up first. No Chrome removals will be replayed.",
      )
    )
      return;
    let snapshot;
    try {
      snapshot = JSON.parse(await file.text());
    } catch {
      throw Error("Invalid backup file.");
    }
    guard(token);
    const restored = await session.restore(
      snapshot,
      value("backupPassword"),
      exists ? value("current") : "",
      next,
      exists,
    );
    shutdown(true);
    channel.postMessage("private");
    await refresh(
      "Backup verified and restored. Review any remaining Chrome copies.",
    );
    guard(token);
    completion(1, restored, $("panel"), settings);
  });
}
async function resetTier() {
  wipe();
  session.plus = await tier();
  if (!gate && !mini) await start();
  else await refresh("Tier updated. Private access locked.");
}
function developer() {
  if (!DEV) return;
  $("panel").insertAdjacentHTML(
    "beforeend",
    `<label>Developer only · Test tier<select id="tier">${option("free", "Free") + option("plus", "LockMarks!+")}</select></label><small>Changing tier locks private access. Full backups retain all records.</small>`,
  );
  $("tier").value = session.plus ? "plus" : "free";
  $("tier").onchange = run(async () => {
    await changeTier(session, value("tier") === "plus");
    channel.postMessage("tier");
    await resetTier();
  });
}
function manager(v: View) {
  $("panel").innerHTML = `<h3>Manage bookmarks</h3>
 ${btn("add", "New Chrome bookmark")}${session.open ? btn("addPrivate", "New private bookmark") : ""}
 <label>Find a folder<input id="findFolder" type="search"></label>
 <label>Chrome destination<select id="destination">${option("", "Choose folder") + folders(v)}</select></label>
 ${btn("mkdir", "New subfolder")}${btn("renameFolder", "Rename folder")}${btn("changeFolder", "Move selected")}${btn("removeMany", "Delete selected")}
 <hr><label>Import bookmark HTML<input type="file" id="importFile" accept=".html,.htm"></label>
 ${btn("import", "Import to chosen Chrome folder")}
 ${session.open ? '<label>Private destination<input id="privatePath" autocomplete="off"></label>' + btn("importPrivate", "Import to private folder") : ""}
 <hr>${btn("tag", "Rename Chrome tag")}${session.open ? btn("privateTag", "Rename private tag") : ""}
 ${btn("done", "Done")}`;
  click("done", () => refresh());
  click("add", async () => editor(v, false));
  click("addPrivate", async () => editor(v, true));
  $("findFolder").oninput = () => {
    $("destination").innerHTML =
      option("", "Choose folder") +
      v.folders
        .filter((f) =>
          f.path.toLowerCase().includes(value("findFolder").toLowerCase()),
        )
        .map((f) => option(f.id, f.path))
        .join("");
  };
  const destination = () => {
    const f = v.folders.find((f) => f.id === value("destination"));
    if (!f) throw Error("Choose a destination folder.");
    return f;
  };
  for (const create of [true, false])
    click(create ? "mkdir" : "renameFolder", async () => {
      const f = destination(),
        title = prompt(create ? "New folder name" : "Rename " + f.path)?.trim();
      if (!title) return;
      await session.write(async (guard) => {
        const current = (await native()).folders.find((x) => x.id === f.id);
        if (current?.path !== f.path) throw Error("Folder changed.");
        guard();
        if (create) await chrome.bookmarks.create({ parentId: f.id, title });
        else await chrome.bookmarks.update(f.id, { title });
      });
      await refresh("Folder saved.");
    });
  for (const del of [true, false])
    click(del ? "removeMany" : "changeFolder", async () => {
      const selected = v.rows.filter(
        (r, i) =>
          document.querySelector<HTMLInputElement>("#item" + i + " input")
            ?.checked,
      );
      if (!selected.length) throw Error("Select Chrome bookmarks first.");
      const to = del ? undefined : destination();
      if (
        !confirm(
          (del ? "Delete " : "Move ") +
            selected.length +
            " Chrome bookmarks " +
            (to?.path || "") +
            "? May sync.",
        )
      )
        return;
      await session.write(async (guard) => {
        for (const r of selected) {
          await verify(r);
          guard();
          if (del) await chrome.bookmarks.remove(r.id);
          else await chrome.bookmarks.move(r.id, { parentId: to!.id });
        }
      });
      await refresh("Chrome updated.");
    });
  for (const priv of [true, false]) {
    click(priv ? "privateTag" : "tag", async () => {
      const from = prompt("Existing tag name"),
        to = from && prompt("New tag name");
      if (!from || !to) return;
      await session.mutate(priv, (l) => rename(l, from, to, session.plus));
      await refresh("Tag renamed.");
    });
    click(priv ? "importPrivate" : "import", async () => {
      const file = $("importFile").files?.[0],
        token = generation;
      if (!file || file.size > limit)
        throw Error("Choose a bookmark HTML file up to 32 MiB.");
      const f = priv
        ? { path: value("privatePath").trim(), id: "" }
        : destination();
      if (!f.path) throw Error("Choose a folder.");
      const pictures = new Map(),
        ds = bookmarks(await file.text(), f.path, pictures);
      guard(token);
      const existing = new Set((priv ? v.secret : v.normal).map((r) => r.url));
      let duplicates = 0;
      for (const d of ds) {
        if (existing.has(d.url)) duplicates++;
        existing.add(d.url);
      }
      if (
        !confirm(
          `Import ${ds.length} bookmarks to ${f.path}? ${duplicates} duplicate URLs will be kept as separate records. Folder hierarchy will be flattened.`,
        )
      )
        return;
      const added = await session.save(
        priv,
        ds,
        f.id,
        undefined,
        undefined,
        true,
      );
      await refresh(
        added.length === ds.length
          ? "Imported " + ds.length + " bookmarks."
          : "Partial import. Confirmed " +
              added.length +
              " of " +
              ds.length +
              ". Review Chrome before retrying.",
      );
      guard(token);
      completion(priv ? 1 : 0, added, $("panel"), settings, {
        drafts: ds,
        pictures,
      });
    });
  }
}
function editor(v: View, priv: boolean, r?: Point) {
  const rows = priv ? v.secret : v.normal;
  const original = r && !priv ? v.rows[r.index] : undefined;
  $("panel").innerHTML =
    `<form id="edit"><h3>${priv ? "Private" : "Chrome"} bookmark</h3><label>Title<input id="title" required autocomplete="off"></label>
 <label>URL<input type="url" id="url" required autocomplete="off"></label>
 ${priv ? privateFolder(rows) : '<label>Chrome folder<select id="folder">' + folders(v) + "</select></label>"}
 ${tagField(rows)}
 <footer>${btn("cancel", "Cancel")}<button class="primary">Save</button></footer></form>`;
  $("title").value = r?.title || "";
  $("url").value = r?.url || "";
  $("tags").value = r?.tags.join(", ") || "";
  if (r) $("folder").value = original?.parent || r.path;
  $("title").focus();
  chips();
  click("cancel", () => refresh());
  form("edit", async () => {
    await session.save(
      priv,
      [
        {
          url: value("url"),
          title: value("title"),
          tags: split(value("tags")),
          path: value("folder"),
          date: Date.now(),
        },
      ],
      value("folder"),
      r?.id,
      original,
    );
    await refresh("Saved.");
  });
}
function actions(r: Point, v: View) {
  const i = r.index;
  if (!r.private && v.rows[i].readonly) return;
  $("actions" + i).insertAdjacentHTML(
    "beforeend",
    btn("edit" + i, "Edit") +
      btn("duplicate" + i, "Duplicate") +
      btn("delete" + i, "Delete") +
      (r.private ? "" : btn("up" + i, "↑") + btn("down" + i, "↓")),
  );
  click("edit" + i, async () => editor(v, r.private, r));
  click("duplicate" + i, () => changeRecord("Duplicate", r, v));
  click("delete" + i, () => changeRecord("Delete", r, v));

  for (const delta of [-1, 1])
    click((delta < 0 ? "up" : "down") + i, async () => {
      await session.write(async (guard) => {
        const n = await verify(v.rows[i]);
        const index = n.index + delta;
        if (
          index < 0 ||
          index >= (await chrome.bookmarks.getChildren(n.parent)).length
        )
          return;
        guard();
        await chrome.bookmarks.move(n.id, { index });
      });
      await refresh("Order updated.");
    });
}

async function changeRecord(name: string, r: Point, v: View) {
  const i = r.index;
  if (name === "Duplicate") {
    await session.save(
      r.private,
      [{ ...r, date: Date.now() }],
      r.private ? "" : v.rows[i].parent,
    );
    await refresh("Duplicate saved.");
    return;
  }
  if (name === "Delete") {
    if (
      !confirm(
        "Delete " +
          r.title +
          " from " +
          (r.private ? "private storage" : "Chrome (may sync)") +
          "?",
      )
    )
      return;
    if (r.private)
      await session.mutate(true, (l) => remove(l, r.id, true, session.plus));
    else
      await session.write(async (guard) => {
        await verify(v.rows[i]);
        guard();
        await chrome.bookmarks.remove(r.id);
      });
    await refresh("Deleted.");
  }
}

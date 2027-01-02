import { layouts, type Layout } from "./charts.ts";
const key = "graphPreferences";
export const modes = ["Website", "Tags", "History", "Folder"];
export const motion = ["Off", "Subtle", "Relaxed"] as const;
export type GraphPrefs = {
  v: 1;
  mode: string;
  layout: Layout;
  day: boolean;
  motion: (typeof motion)[number];
};
export function preferences(
  raw = globalThis.localStorage?.getItem(key),
): GraphPrefs {
  try {
    const o = JSON.parse(raw || "null");
    if (
      o?.v === 1 &&
      modes.includes(o.mode) &&
      layouts.includes(o.layout) &&
      motion.includes(o.motion) &&
      typeof o.day === "boolean"
    )
      return {
        v: 1,
        mode: o.mode,
        layout: o.layout,
        motion: o.motion,
        day: o.day,
      };
  } catch {
    /* Invalid values revert together. */
  }
  return {
    v: 1,
    mode: "Website",
    layout: "Free Map",
    motion: "Off",
    day: false,
  };
}
export const uses = [
  "Drag groups to arrange your collection.",
  "Follow branches from top to bottom.",
  "Read long paths from left to right.",
  "Explore branches by sector and depth.",
  "Compare groups and open a cluster.",
  "Inspect saved age from inner to outer orbit.",
  "Find shared tags, sites and folders.",
  "Compare saved activity across time lanes.",
];
function miniature(i: number) {
  const shapes = [
    "M18 25L34 15L60 34L76 14M34 15L22 41M60 34L86 35",
    "M50 8V18H20V30M50 18H80V30M20 30L11 43M20 30L29 43M80 30L70 43M80 30L90 43",
    "M11 26H34V11H62M34 26V41H62M62 11H78V5H91M78 11V18H91M62 41H91",
    "M50 25L25 15L12 6M25 15L11 23M50 25L68 15L84 8M68 15L88 24M50 25L41 40L24 44M41 40L60 46",
    "M20 13L12 5M20 13L33 8M20 13L26 21M73 13L62 5M73 13L84 7M73 13L81 22M20 38L9 43M20 38L32 44M73 38L60 44M73 38L86 41",
    "M50 25m-43 0a43 18 0 1 0 86 0a43 18 0 1 0 -86 0M50 25m-25 0a25 10 0 1 0 50 0a25 10 0 1 0 -50 0",
    "M50 26Q24 29 17 9M50 26Q31 13 12 36M50 26Q70 30 76 7M50 26Q78 15 89 36M50 26Q57 40 69 44",
    "M9 10H91M9 25H91M9 40H91",
  ];
  const nodes = [
    [
      [18, 25],
      [34, 15],
      [60, 34],
      [76, 14],
      [22, 41],
      [86, 35],
    ],
    [
      [50, 8],
      [20, 30],
      [80, 30],
      [11, 43],
      [90, 43],
    ],
    [
      [11, 26],
      [62, 11],
      [62, 41],
      [91, 5],
      [91, 18],
      [91, 41],
    ],
    [
      [50, 25],
      [25, 15],
      [68, 15],
      [41, 40],
      [84, 8],
    ],
    [
      [20, 13],
      [73, 13],
      [20, 38],
      [73, 38],
    ],
    [
      [50, 25],
      [25, 25],
      [82, 13],
      [64, 40],
    ],
    [
      [50, 26],
      [17, 9],
      [12, 36],
      [76, 7],
      [89, 36],
      [69, 44],
    ],
    [
      [16, 10],
      [74, 10],
      [42, 25],
      [55, 40],
      [86, 40],
    ],
  ];
  return `<svg viewBox="0 0 100 50" aria-hidden="true"><path fill="none" stroke="#71a2a6" d="${shapes[i]}"/>${nodes[i].map(([x, y], j) => `<circle cx="${x}" cy="${y}" r="${j === 0 ? 4 : 2 + (j % 2)}" fill="${["#287f8b", "#785baf", "#bf8224"][j % 3]}"/>`).join("")}</svg>`;
}
export function chooser(signal: AbortSignal, change: (p: GraphPrefs) => void) {
  const button = document.getElementById("layoutPicker")!,
    dialog = document.getElementById("layouts") as HTMLDialogElement;
  const render = (p: GraphPrefs) => {
    const control = document.querySelector<HTMLSelectElement>("#ambient");
    if (control) control.value = p.motion;
    button.textContent = p.layout + " ▾";
    dialog.innerHTML =
      "<h2>Layout</h2><section>" +
      layouts
        .map(
          (name, i) =>
            `<button data-layout="${name}" aria-pressed="${p.layout === name}">${miniature(i)}<b>${name}</b><small>${uses[i]}</small></button>`,
        )
        .join("") +
      '</section><form method="dialog"><button>Close</button></form>';
  };
  const save = (next: Partial<GraphPrefs>) => {
    const p = preferences(JSON.stringify({ ...preferences(), ...next }));
    localStorage.setItem(key, JSON.stringify(p));
    render(p);
    change(p);
  };
  button.onclick = () => dialog.showModal();
  dialog.onclick = (e) => {
    const layout = (e.target as HTMLElement).closest<HTMLButtonElement>(
      "[data-layout]",
    )?.dataset.layout as Layout;
    if (layout) {
      dialog.close();
      save({ layout });
    }
  };
  window.addEventListener(
    "storage",
    (e) => {
      if (e.key === key || e.key === null) {
        const p = preferences();
        render(p);
        change(p);
      }
    },
    { signal },
  );
  render(preferences());
  return save;
}

export function motionControl(
  root: HTMLElement,
  change: (p: GraphPrefs) => void,
) {
  root.insertAdjacentHTML(
    "afterbegin",
    '<h3>Graph</h3><label>Ambient Motion<select id="ambient">' +
      motion.map((m) => "<option>" + m + "</option>").join("") +
      "</select></label><small>Pauses during interaction. Your device’s reduced motion setting takes priority.</small>",
  );
  const control = root.querySelector<HTMLSelectElement>("#ambient")!;
  control.value = preferences().motion;
  control.onchange = () => {
    const next = preferences(
      JSON.stringify({ ...preferences(), motion: control.value }),
    );
    localStorage.setItem(key, JSON.stringify(next));
    change(next);
  };
}

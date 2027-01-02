// Screen pixels, independent of D3 world units. Boundaries may intersect without
// their centers being onscreen. Text may overlap other text, never a control.
export function visible(x: number, y: number, r: number, right: number) {
  return (
    right > 0 &&
    Math.hypot(Math.max(-x, 0, x - right), Math.max(-y, 0, y - innerHeight)) <=
      r
  );
}
const clamp = (n: number, max: number) => Math.max(5, Math.min(n, max - 5));
export function placeLabels(labels: HTMLElement, right: number) {
  const obstacles = Array.from(
    document.querySelectorAll(
      ".searchbar,.searchbar .filterPanel,.searchbar .options,.searchbar .tokens,.searchbar .searchError,.tools,#navigation,#compact,.caption,.hint,#preview",
    ),
  )
    .map((e) => e.getBoundingClientRect())
    .filter((b) => b.width && b.height);
  const nodes = Array.from(labels.querySelectorAll("span"));
  // Batch all layout reads before writes, including wrapped names after font changes.
  const sizes = nodes.map((n) => n.getBoundingClientRect());
  nodes.forEach((n, i) => {
    const { width: w, height: h } = sizes[i],
      cx = Number(n.dataset.x),
      cy = Number(n.dataset.y),
      offset = Number(n.dataset.offset);
    const below = cy + offset,
      above = cy - offset - h;
    const xs = [cx - w / 2, cx + offset, cx - offset - w, 5, right - w - 5],
      ys = [below, above, cy - h / 2, 5, innerHeight - h - 5];
    for (const b of obstacles) {
      xs.push(b.left - w - 5, b.right + 5);
      ys.push(b.top - h - 5, b.bottom + 5);
    }
    let best = Infinity,
      x = 5,
      y = 5;
    for (const a of xs)
      for (const b of ys) {
        const left = clamp(a, right - w),
          top = clamp(b, innerHeight - h);
        const cost =
          Math.hypot(left + w / 2 - cx, top - below) +
          (top < cy ? 2 : 0) +
          (top < below && top + h > cy - offset ? offset * 2 : 0);
        if (
          cost >= best ||
          obstacles.some(
            (r) =>
              left < r.right + 3 &&
              left + w > r.left - 3 &&
              top < r.bottom + 3 &&
              top + h > r.top - 3,
          )
        )
          continue;
        best = cost;
        x = left;
        y = top;
        if (!cost) break;
      }
    n.style.transform = "translate(" + x + "px," + y + "px)";
    const dx = cx - (x + w / 2),
      dy = cy - (y + h / 2);
    if (Math.abs(dx) > 1 || Math.abs(y - below) > 1) {
      n.style.setProperty("--length", Math.hypot(dx, dy) + "px");
      n.style.setProperty("--angle", Math.atan2(dy, dx) + "rad");
    } else n.style.removeProperty("--length");
  });
}

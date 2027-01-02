import { build } from "esbuild";
import {
  readFileSync,
  utimesSync,
  chmodSync,
  mkdirSync,
  rmSync,
  writeFileSync,
  copyFileSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
const dev = process.argv[2] !== "release",
  outdir = dev ? "dist" : "release";
rmSync(outdir, { recursive: true, force: true });
mkdirSync(outdir, { recursive: true });
const { metafile } = await build({
  metafile: true,
  entryPoints: ["src/ui.ts", "src/worker.ts", "src/scanner.ts"],
  outdir,
  bundle: true,
  define: { DEV: String(dev) },
  minify: true,
});
for (const name of ["popup", "page"])
  writeFileSync(
    outdir + "/" + name + ".html",
    `<!doctype html><html lang="en"><meta charset="utf-8"><title>LockMarks!</title><link rel="stylesheet" href="style.css"><body class="${name}"><main></main><script src="ui.js"></script></body></html>`,
  );
copyFileSync("src/style.css", outdir + "/style.css");
copyFileSync("src/icon.png", outdir + "/icon.png");
writeFileSync(
  outdir + "/manifest.json",
  JSON.stringify(
    {
      manifest_version: 3,
      icons: { 128: "icon.png" },
      name: "LockMarks!",
      version: "1.4.0",
      permissions: ["bookmarks", "activeTab", "storage", "contextMenus"],
      optional_host_permissions: ["https://*/*", "http://*/*"],
      action: { default_popup: "popup.html" },
      background: { service_worker: "worker.js" },
      content_security_policy: {
        extension_pages:
          "script-src 'self' 'wasm-unsafe-eval'; object-src 'none'; connect-src https: http:; img-src 'self' blob:; base-uri 'none'",
      },
    },
    null,
    2,
  ),
);
const packages = [
  ...new Set(
    Object.keys(metafile.inputs)
      .filter((x) => x.startsWith("node_modules/"))
      .map((x) => x.split("/")[1]),
  ),
].sort();
console.log("Bundled packages", packages);
const licenses = packages.map(
  (pkg) =>
    pkg + "\n" + readFileSync("node_modules/" + pkg + "/LICENSE", "utf8"),
);
writeFileSync(outdir + "/THIRD-PARTY.txt", licenses.join("\n"));
{
  const files = [
    "manifest.json",
    "icon.png",
    "page.html",
    "popup.html",
    "style.css",
    "worker.js",
    "scanner.js",
    "ui.js",
    "THIRD-PARTY.txt",
  ];
  for (const name of files) {
    const path = outdir + "/" + name;
    chmodSync(path, 0o644);
    utimesSync(path, 946684800, 946684800);
  }
  writeFileSync(
    dev ? "LockMarks-E30-owner.zip" : "LockMarks-E30-store.zip",
    execFileSync("zip", ["-Xq", "-", ...files], {
      cwd: outdir,
      env: { ...process.env, TZ: "UTC" },
    }),
  );
}

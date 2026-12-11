// Zero-dependency static build: copies the site into dist/ for hosts
// that publish a build directory (e.g. Render Static Sites).
// The Web Service path (render.yaml) serves the root directly and never
// needs this — but having a working `yarn build` makes both paths succeed.
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const dist = join(root, "dist");

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

for (const item of ["index.html", "css", "js"]) {
  const from = join(root, item);
  if (existsSync(from)) cpSync(from, join(dist, item), { recursive: true });
}
if (existsSync(join(root, "public"))) {
  cpSync(join(root, "public"), dist, { recursive: true });
}

console.log("Static build complete -> dist/");

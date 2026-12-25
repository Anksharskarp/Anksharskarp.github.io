import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { basename, join } from "node:path";
import { generate, root } from "./generate.mjs";
generate();
const dist = join(root, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
for (const name of [
  "index.html",
  "blog",
  "classes",
  "tools",
  "assets",
  "images",
  "LICENSE",
  ".nojekyll",
]) {
  const source = join(root, name);
  if (!existsSync(source)) continue;
  // Directory copies also see ignored files that developers keep locally.
  cpSync(source, join(dist, name), {
    recursive: true,
    filter(path) {
      const file = basename(path);
      if (file.startsWith(".")) return path === join(root, ".nojekyll");
      return !/transcript.*\.pdf$/i.test(file);
    },
  });
}
console.log("Build complete → dist/");

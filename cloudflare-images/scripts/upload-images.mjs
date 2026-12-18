import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const siteRoot = resolve(root, "..");
const originals = JSON.parse(readFileSync(resolve(siteRoot, "src/data/trip-originals.json"), "utf8"));
const bucket = "sherling-website";
const wrangler = resolve(root, "node_modules/wrangler/bin/wrangler.js");
const files = [...new Set(Object.values(originals).map((o) => o.src.split("/").pop()))].sort();

for (const file of files) {
  const source = resolve(siteRoot, "public/trips/originals", file);
  if (!existsSync(source)) {
    console.log(`skip ${file}（新上传原图已直接存入 R2）`);
    continue;
  }
  const key = `${bucket}/originals/${file}`;
  console.log(`uploading ${file}`);
  const r = spawnSync(process.execPath, [wrangler, "r2", "object", "put", key, "--file", source, "--remote"], {
    cwd: root,
    stdio: "inherit",
  });
  if (r.status !== 0) process.exit(r.status || 1);
}

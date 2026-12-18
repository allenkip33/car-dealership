// Real 3D car models from Sketchfab, for cars that have none.
//   npm run models -- use 3=<model uid>   downloads, shrinks and attaches a model to car 3
// Only CC0 and CC BY models are accepted: the others forbid business use or changes.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import pg from "pg";

for (const file of [".env.local", ".env"]) if (existsSync(file)) process.loadEnvFile(file);
const token = process.env.SKETCHFAB_API_TOKEN;
if (!token || !process.env.DATABASE_URL) {
  console.error("Set SKETCHFAB_API_TOKEN and DATABASE_URL in .env.local first.");
  process.exit(1);
}
const ALLOWED = { cc0: "CC0 1.0", by: "CC BY 4.0" };

/** Tries a download up to three times: large files sometimes drop halfway. */
async function download(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Download said ${response.status}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((r) => setTimeout(r, 3000 * attempt));
    }
  }
}

async function api(path) {
  const response = await fetch(`https://api.sketchfab.com/v3/${path}`, { headers: { Authorization: `Token ${token}` } });
  if (!response.ok) throw new Error(`Sketchfab said ${response.status} for ${path}: ${(await response.text()).slice(0, 200)}`);
  return response.json();
}

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const [command, ...pairs] = process.argv.slice(2);
if (command !== "use" || pairs.length === 0) {
  console.error("Use: npm run models -- use 3=<model uid> 5=<model uid>");
  process.exit(1);
}

let failed = 0;
for (const pair of pairs) {
  try {
    await attach(pair);
  } catch (error) {
    failed++;
    console.error(`${pair}: not attached. ${error.message}`);
  }
}
await db.end();
if (failed) process.exitCode = 1;

async function attach(pair) {
  const [carId, uid] = pair.split("=");
  if (!/^\d+$/.test(carId) || !/^[0-9a-f]{32}$/.test(uid ?? "")) throw new Error(`Not a car id and model uid: ${pair}`);
  const model = await api(`models/${uid}`);
  const license = ALLOWED[model.license?.slug];
  if (!license) {
    console.error(`Car ${carId}: skipped "${model.name}". Its licence (${model.license?.label}) doesn't allow use by a business.`);
    return;
  }
  const { glb } = await api(`models/${uid}/download`);
  if (!glb?.url) throw new Error(`"${model.name}" has no .glb download.`);

  const work = mkdtempSync(join(tmpdir(), "car-model-"));
  try {
    const raw = join(work, "raw.glb");
    writeFileSync(raw, await download(glb.url));
    const out = `public/models/car-${carId}-${uid.slice(0, 8)}.glb`;
    execFileSync("npx", ["gltf-transform", "optimize", raw, out, "--compress", "draco", "--texture-compress", "webp", "--texture-size", "2048"], { stdio: "ignore" });
    const credit = {
      title: model.name,
      author: model.user.displayName,
      author_url: model.user.profileUrl,
      source_url: model.viewerUrl,
      license,
      license_url: model.license.url,
    };
    await db.query("update cars set model_url = $2, model_credit = $3 where id = $1", [Number(carId), `/${out.slice("public/".length)}`, credit]);
    console.log(`Car ${carId}: "${model.name}" by ${credit.author}, ${(statSync(raw).size / 1e6).toFixed(1)} MB shrunk to ${(statSync(out).size / 1e6).toFixed(1)} MB`);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

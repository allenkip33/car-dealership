// Example photos from Unsplash.
//   npm run photos -- find 3 7 9          saves and lists candidate photos for those cars (all without photos if none given)
//   npm run photos -- find 3="BMW M4 F82"  searches with your own words
//   npm run photos -- use 3=abc,def       attaches those Unsplash photo ids to car 3, in that order
//   npm run photos -- hero abc            the home page photo
// Unsplash allows 50 requests an hour on a new key, so this waits and carries on when it runs out.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import pg from "pg";

for (const file of [".env.local", ".env"]) if (existsSync(file)) process.loadEnvFile(file);
const key = process.env.UNSPLASH_ACCESS_KEY;
const app = process.env.UNSPLASH_APP_NAME || "car_dealership";
if (!key || !process.env.DATABASE_URL) {
  console.error("Set UNSPLASH_ACCESS_KEY and DATABASE_URL in .env.local first.");
  process.exit(1);
}
const cacheDir = "node_modules/.cache/unsplash";
mkdirSync(cacheDir, { recursive: true });
const cached = (id) => (existsSync(`${cacheDir}/${id}.json`) ? JSON.parse(readFileSync(`${cacheDir}/${id}.json`, "utf8")) : null);
const remember = (photo) => writeFileSync(`${cacheDir}/${photo.id}.json`, JSON.stringify(photo));

async function unsplash(path) {
  for (;;) {
    const response = await fetch(new URL(path, "https://api.unsplash.com/"), {
      headers: { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" },
    });
    if (response.ok) return response.json();
    if (response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0") {
      console.log("Unsplash's hourly limit is used up. Trying again in 5 minutes.");
      await new Promise((r) => setTimeout(r, 5 * 60_000));
      continue;
    }
    throw new Error(`Unsplash said ${response.status}: ${await response.text()}`);
  }
}

async function photo(id) {
  const known = cached(id);
  if (known) return known;
  const p = await unsplash(`photos/${encodeURIComponent(id)}`);
  remember(p);
  return p;
}

/** The address and credit to store for a photo. */
async function forSite(id) {
  const p = await photo(id);
  used.push(p);
  const utm = `utm_source=${app}&utm_medium=referral`;
  return { url: `${p.urls.raw}&w=1600&q=80&fm=jpg&fit=max`, credit: { name: p.user.name, profile: `${p.user.links.html}?${utm}`, site: `https://unsplash.com/?${utm}` } };
}

// Unsplash requires a "download" call for each photo put to use. These are made after the
// photos are saved, so the site has them at once even when the hourly limit makes this slow.
const used = [];
async function reportUse() {
  for (const p of used) await unsplash(p.links.download_location.replace("https://api.unsplash.com/", ""));
  if (used.length) console.log(`Told Unsplash about ${used.length} photos`);
}

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const [command, ...rest] = process.argv.slice(2);

if (command === "find") {
  const words = Object.fromEntries(rest.filter((a) => a.includes("=")).map((a) => a.split(/=(.*)/s).slice(0, 2)));
  const ids = rest.map((a) => Number(a.split("=")[0]));
  const { rows } = ids.length
    ? await db.query("select id, make, model from cars where id = any($1) order by id", [ids])
    : await db.query("select id, make, model from cars where photo_urls = '{}' order by id");
  for (const car of rows) {
    const q = encodeURIComponent(words[car.id] ?? `${car.make} ${car.model}`);
    const { results } = await unsplash(`search/photos?query=${q}&per_page=20&orientation=landscape&content_filter=high`);
    console.log(`\nCar ${car.id}: ${car.make} ${car.model}`);
    for (const p of results) {
      remember(p);
      console.log(`  ${p.id}  ${p.urls.small}  ${p.alt_description ?? ""}`);
    }
  }
} else if (command === "use") {
  for (const pair of rest) {
    const [carId, ids] = pair.split("=");
    const urls = [];
    const credits = {};
    for (const id of ids.split(",")) {
      const { url, credit } = await forSite(id);
      urls.push(url);
      credits[url] = credit;
    }
    await db.query("update cars set photo_urls = $2, photo_credits = $3 where id = $1", [Number(carId), urls, credits]);
    console.log(`Car ${carId}: ${urls.length} photos`);
  }
} else if (command === "hero") {
  const { url, credit } = await forSite(rest[0]);
  await db.query("update settings set hero_photo = $1, hero_credit = $2", [url, credit]);
  console.log("Home page photo set");
} else {
  console.error("Use: npm run photos -- find [car ids], use 3=photoId,photoId, or hero photoId");
  process.exitCode = 1;
}
await db.end();
await reportUse();

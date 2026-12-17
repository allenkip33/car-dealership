import { existsSync, readFileSync } from "node:fs";
import pg from "pg";

for (const file of [".env.local", ".env"]) if (existsSync(file)) process.loadEnvFile(file);
const url = process.env.DATABASE_URL;
const name = process.argv[2];
if (!url || !["schema", "seed"].includes(name)) {
  console.error(url ? "Use: node scripts/db.mjs schema|seed" : "Set DATABASE_URL in .env.local first.");
  process.exit(1);
}
const client = new pg.Client({ connectionString: url });
await client.connect();
await client.query(readFileSync(`database/${name}.sql`, "utf8"));
await client.end();
console.log(`Done: ${name}`);

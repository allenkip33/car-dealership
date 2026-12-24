// Writes the cars in the database to database/seed.sql, so a fresh copy of the site
// starts with the same sample cars, photos and 3D models. Orders and requests are not copied.
import { existsSync, writeFileSync } from "node:fs";
import pg from "pg";

// PostgreSQL sends bigint, such as the price, as text. Read it as a number so the seed file loads again.
pg.types.setTypeParser(pg.types.builtins.INT8, Number);

for (const file of [".env.local", ".env"]) if (existsSync(file)) process.loadEnvFile(file);
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const columns = ["make", "model", "year", "body", "price", "mileage_km", "fuel", "transmission", "color_name", "color_hex", "description", "photo_urls", "photo_credits", "model_url", "model_credit"];
const { rows } = await db.query(`select ${columns.join(", ")} from cars where status <> 'hidden' order by id`);
await db.end();

const literal = (v) =>
  v === null ? "null"
  : typeof v === "number" ? String(v)
  : Array.isArray(v) ? `array[${v.map(literal).join(", ")}]::text[]`
  : typeof v === "object" ? `${literal(JSON.stringify(v))}::jsonb`
  : `'${String(v).replaceAll("'", "''")}'`;

writeFileSync("database/seed.sql", `-- Sample cars so the site has something to show. Prices and details are made up.
-- Example photos come from Unsplash and 3D models from Sketchfab, both credited on the site.
-- Does nothing when there are already cars. Made by: npm run db:export-seed
insert into cars (${columns.join(", ")})
select * from (values
${rows.map((r) => `  (${columns.map((c) => literal(r[c])).join(", ")})`).join(",\n")}
) as sample (${columns.join(", ")})
where not exists (select 1 from cars);
`);
console.log(`Wrote ${rows.length} cars to database/seed.sql`);

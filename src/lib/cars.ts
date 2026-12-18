import { BODY_TYPES, type BodyType, type Car, type PhotoCredit } from "../types/car.ts";
import { query } from "./db.ts";
import { toMinor } from "./money.ts";

export interface CarSearch {
  q?: string;
  body?: BodyType;
  max?: number;
  sort: "newest" | "price-low" | "price-high" | "mileage";
}

const SORTS = {
  newest: "created_at desc, id desc",
  "price-low": "price asc, id",
  "price-high": "price desc, id",
  mileage: "mileage_km asc, id",
} as const;

/** Reads search choices from a web address and drops anything that makes no sense. */
export function readSearch(params: Record<string, string | string[] | undefined>): CarSearch {
  const one = (k: string) => (typeof params[k] === "string" ? (params[k] as string).trim() : "");
  const max = Number(one("max"));
  const sort = one("sort");
  return {
    q: one("q").slice(0, 80) || undefined,
    body: BODY_TYPES.find((b) => b === one("body")),
    max: max > 0 && max < 1e10 ? max : undefined,
    sort: sort in SORTS ? (sort as CarSearch["sort"]) : "newest",
  };
}

export function findCars(s: CarSearch, limit = 100): Promise<Car[]> {
  return query<Car>(
    `select * from cars
      where status in ('available','reserved')
        and ($1::text is null or position(lower($1) in lower(year || ' ' || make || ' ' || model)) > 0)
        and ($2::text is null or body = $2)
        and ($3::bigint is null or price <= $3)
      order by (status = 'available') desc, ${SORTS[s.sort]} limit $4`,
    [s.q ?? null, s.body ?? null, s.max ? toMinor(s.max) : null, limit],
  );
}

export async function getCar(id: string | number): Promise<Car | null> {
  const n = Number(id);
  if (!Number.isInteger(n) || n < 1 || n > 2_147_483_647) return null;
  const [car] = await query<Car>("select * from cars where id = $1 and status <> 'hidden'", [n]);
  return car ?? null;
}

/** The home page photo and its photographer, set with: npm run photos -- hero <photo id> */
export async function getHeroPhoto(): Promise<{ url: string; credit: PhotoCredit | null } | null> {
  const [row] = await query<{ hero_photo: string | null; hero_credit: PhotoCredit | null }>("select hero_photo, hero_credit from settings where id = 1");
  return row?.hero_photo ? { url: row.hero_photo, credit: row.hero_credit } : null;
}

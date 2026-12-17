import pg from "pg";

// Amounts are bigint and stay far below 2^53; dates stay as plain YYYY-MM-DD text.
pg.types.setTypeParser(20, (v) => {
  const n = Number(v);
  if (!Number.isSafeInteger(n)) throw new Error("Number from the database is too large.");
  return n;
});
pg.types.setTypeParser(1700, Number);
pg.types.setTypeParser(1082, (v) => v);

// Kept on globalThis so reloads during development reuse one pool.
const store = globalThis as unknown as { carDealerPool?: pg.Pool };

export function pool(): pg.Pool {
  if (!store.carDealerPool) {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set. See README.md.");
    store.carDealerPool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  }
  return store.carDealerPool;
}

export async function query<T>(sql: string, values: unknown[] = []): Promise<T[]> {
  return (await pool().query(sql, values)).rows as T[];
}

export async function transaction<T>(work: (db: pg.PoolClient) => Promise<T>): Promise<T> {
  const db = await pool().connect();
  try {
    await db.query("begin");
    const result = await work(db);
    await db.query("commit");
    return result;
  } catch (error) {
    await db.query("rollback");
    throw error;
  } finally {
    db.release();
  }
}

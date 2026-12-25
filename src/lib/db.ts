import { Pool } from "pg";

const globalForDb = globalThis as unknown as {
  pgPool?: Pool;
};

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL belum di-set di environment variables");
  }

  return new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });
}

export const db =
  globalForDb.pgPool ??
  (globalForDb.pgPool =
    process.env.DATABASE_URL
      ? createPool()
      : (new Proxy({} as Pool, {
          get(_target, prop) {
            const pool = globalForDb.pgPool ?? (globalForDb.pgPool = createPool());
            const value = Reflect.get(pool, prop, pool);
            return typeof value === "function" ? value.bind(pool) : value;
          },
        })));
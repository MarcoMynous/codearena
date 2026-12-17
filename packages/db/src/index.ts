import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  codearenaPool?: Pool;
};

const pool =
  globalForDb.codearenaPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.codearenaPool = pool;
}

export const db = drizzle(pool, { schema });
export * from "./schema";
export { eq, and, or, desc, asc, sql } from "drizzle-orm";

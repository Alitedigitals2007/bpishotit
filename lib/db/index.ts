import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL not set");
  }
  const sql = neon(url);
  return drizzle(sql, { schema });
}

// Lazy database instance - only creates connection when first accessed
let dbInstance: ReturnType<typeof getDb> | null = null;
export const db = new Proxy({} as ReturnType<typeof getDb>, {
  get(target, prop) {
    if (!dbInstance) {
      dbInstance = getDb();
    }
    return Reflect.get(dbInstance, prop);
  },
});

export { schema };
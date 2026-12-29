import { resolve } from "node:path";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { createOrdersDatabase } from "./client";

const { sqlite, db } = createOrdersDatabase();

try {
  migrate(db, { migrationsFolder: resolve(import.meta.dir, "../../drizzle") });
  console.log("Orders migrations applied.");
} finally {
  sqlite.close();
}

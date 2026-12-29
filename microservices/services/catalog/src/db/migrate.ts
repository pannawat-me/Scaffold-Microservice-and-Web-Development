import { resolve } from "node:path";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { createCatalogDatabase } from "./client";

const { sqlite, db } = createCatalogDatabase();

try {
  migrate(db, { migrationsFolder: resolve(import.meta.dir, "../../drizzle") });
  console.log("Catalog migrations applied.");
} finally {
  sqlite.close();
}

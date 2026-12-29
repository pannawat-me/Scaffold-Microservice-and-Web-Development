import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { Database } from "bun:sqlite";
import { drizzle, type BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import { catalogConfig } from "../config";
import * as schema from "./schema";

export type CatalogDatabase = BunSQLiteDatabase<typeof schema>;

export type CatalogDbConnection = {
  sqlite: Database;
  db: CatalogDatabase;
};

/** Open an isolated SQLite connection for Catalog Service and bind Drizzle schema. */
export function createCatalogDatabase(
  databasePath: string = catalogConfig.databasePath,
): CatalogDbConnection {
  if (databasePath !== ":memory:" && !databasePath.startsWith("file::memory:")) {
    mkdirSync(dirname(resolve(databasePath)), { recursive: true });
  }

  const sqlite = new Database(databasePath);
  sqlite.run("PRAGMA foreign_keys = ON;");

  const db = drizzle({ client: sqlite, schema });
  return { sqlite, db };
}

/** Verify Catalog Service SQLite connectivity by running SELECT 1. */
export function probeCatalogDatabase(sqlite: Database): boolean {
  try {
    const probe = sqlite.query("SELECT 1 AS ready").get() as { ready?: number } | null;
    return probe?.ready === 1;
  } catch {
    return false;
  }
}

let cachedConnection: CatalogDbConnection | null = null;

/** Return the shared Catalog Service SQLite and Drizzle connection for runtime use. */
export function getCatalogDb(): CatalogDbConnection {
  if (!cachedConnection) {
    cachedConnection = createCatalogDatabase(catalogConfig.databasePath);
  }
  return cachedConnection;
}

import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { Database } from "bun:sqlite";
import { drizzle, type BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import { ordersConfig } from "../config";
import * as schema from "./schema";

export type OrdersDatabase = BunSQLiteDatabase<typeof schema>;

export type OrdersDbConnection = {
  sqlite: Database;
  db: OrdersDatabase;
};

/** Open an isolated SQLite connection for Order Service and bind Drizzle schema. */
export function createOrdersDatabase(
  databasePath: string = ordersConfig.databasePath,
): OrdersDbConnection {
  if (databasePath !== ":memory:" && !databasePath.startsWith("file::memory:")) {
    mkdirSync(dirname(resolve(databasePath)), { recursive: true });
  }

  const sqlite = new Database(databasePath);
  sqlite.run("PRAGMA foreign_keys = ON;");

  const db = drizzle({ client: sqlite, schema });
  return { sqlite, db };
}

/** Verify Order Service SQLite connectivity by running SELECT 1. */
export function probeOrdersDatabase(sqlite: Database): boolean {
  try {
    const probe = sqlite.query("SELECT 1 AS ready").get() as { ready?: number } | null;
    return probe?.ready === 1;
  } catch {
    return false;
  }
}

let cachedConnection: OrdersDbConnection | null = null;

/** Return the shared Order Service SQLite and Drizzle connection for runtime use. */
export function getOrdersDb(): OrdersDbConnection {
  if (!cachedConnection) {
    cachedConnection = createOrdersDatabase(ordersConfig.databasePath);
  }
  return cachedConnection;
}

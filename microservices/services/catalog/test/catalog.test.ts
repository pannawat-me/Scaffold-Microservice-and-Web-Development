import { afterEach, describe, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { resolve } from "node:path";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import drizzleConfig from "../drizzle.config";
import { createCatalogApp } from "../src/app";
import { loadCatalogConfig } from "../src/config";
import { createCatalogDatabase } from "../src/db/client";
import * as schema from "../src/db/schema";

const openDatabases: Database[] = [];

afterEach(() => {
  while (openDatabases.length > 0) {
    openDatabases.pop()?.close();
  }
});

describe("Catalog Service boundary & health", () => {
  test("config uses port 3101, service name catalog, and catalog.sqlite path matching drizzle config", () => {
    const config = loadCatalogConfig();
    const expectedDbPath = resolve(import.meta.dir, "..", "data", "catalog.sqlite");

    expect(config.serviceName).toBe("catalog");
    expect(config.port).toBe(3101);
    expect(config.databaseName).toBe("catalog.sqlite");
    expect(config.databasePath).toBe(expectedDbPath);
    expect((drizzleConfig as { dbCredentials?: { url?: string } }).dbCredentials?.url).toBe(
      expectedDbPath,
    );
  });

  test("GET /health runs SELECT 1 on catalog SQLite and reports service/database name without secrets", async () => {
    const { sqlite } = createCatalogDatabase(":memory:");
    openDatabases.push(sqlite);

    const app = createCatalogApp(sqlite);
    const response = await app.handle(new Request("http://localhost:3101/health"));

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toEqual({
      status: "ok",
      service: "catalog",
      database: "catalog.sqlite",
      checks: {
        database: "ok",
      },
    });
    const serialized = JSON.stringify(body);
    expect(serialized).not.toContain("password");
    expect(serialized).not.toContain("token");
  });

  test("GET /health returns 503 when catalog SQLite connection fails SELECT 1", async () => {
    const { sqlite } = createCatalogDatabase(":memory:");
    sqlite.close();

    const app = createCatalogApp(sqlite);
    const response = await app.handle(new Request("http://localhost:3101/health"));

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      status: "error",
      service: "catalog",
      database: "catalog.sqlite",
      checks: {
        database: "error",
      },
    });
  });

  test("catalog migrations create only products table in isolated SQLite", () => {
    const { sqlite, db } = createCatalogDatabase(":memory:");
    openDatabases.push(sqlite);

    migrate(db, { migrationsFolder: resolve(import.meta.dir, "..", "drizzle") });

    const tables = sqlite
      .query("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
      .all() as Array<{ name: string }>;
    const tableNames = tables.map((row) => row.name);

    expect(tableNames).toContain("products");
    expect(tableNames).not.toContain("orders");
    expect(tableNames).not.toContain("order_items");

    db.insert(schema.products)
      .values({
        id: "pen-01",
        sku: "PEN-01",
        name: "ปากกาลูกลื่น",
        priceCents: 12900,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      })
      .run();

    const inserted = db.select().from(schema.products).all();
    expect(inserted).toHaveLength(1);
    expect(inserted[0]?.id).toBe("pen-01");
  });

  test("catalog source files never import or open orders service", async () => {
    const files = ["config.ts", "app.ts", "index.ts", "db/schema.ts", "db/client.ts"];
    for (const relPath of files) {
      const text = await Bun.file(resolve(import.meta.dir, "..", "src", relPath)).text();
      expect(text).not.toContain("services/orders");
      expect(text).not.toContain("orders.sqlite");
    }
  });
});

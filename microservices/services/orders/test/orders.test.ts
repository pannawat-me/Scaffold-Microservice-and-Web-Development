import { afterEach, describe, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { resolve } from "node:path";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import drizzleConfig from "../drizzle.config";
import { createOrdersApp } from "../src/app";
import { loadOrdersConfig } from "../src/config";
import { createOrdersDatabase } from "../src/db/client";
import * as schema from "../src/db/schema";

const openDatabases: Database[] = [];

afterEach(() => {
  while (openDatabases.length > 0) {
    openDatabases.pop()?.close();
  }
});

describe("Order Service boundary & health", () => {
  test("config uses port 3102, service name orders, and orders.sqlite path matching drizzle config", () => {
    const config = loadOrdersConfig();
    const expectedDbPath = resolve(import.meta.dir, "..", "data", "orders.sqlite");

    expect(config.serviceName).toBe("orders");
    expect(config.port).toBe(3102);
    expect(config.databaseName).toBe("orders.sqlite");
    expect(config.databasePath).toBe(expectedDbPath);
    expect((drizzleConfig as { dbCredentials?: { url?: string } }).dbCredentials?.url).toBe(
      expectedDbPath,
    );
  });

  test("GET /health runs SELECT 1 on orders SQLite and reports service/database name without secrets", async () => {
    const { sqlite } = createOrdersDatabase(":memory:");
    openDatabases.push(sqlite);

    const app = createOrdersApp(sqlite);
    const response = await app.handle(new Request("http://localhost:3102/health"));

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toEqual({
      status: "ok",
      service: "orders",
      database: "orders.sqlite",
      checks: {
        database: "ok",
      },
    });
    const serialized = JSON.stringify(body);
    expect(serialized).not.toContain("password");
    expect(serialized).not.toContain("token");
  });

  test("GET /health returns 503 when orders SQLite connection fails SELECT 1", async () => {
    const { sqlite } = createOrdersDatabase(":memory:");
    sqlite.close();

    const app = createOrdersApp(sqlite);
    const response = await app.handle(new Request("http://localhost:3102/health"));

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      status: "error",
      service: "orders",
      database: "orders.sqlite",
      checks: {
        database: "error",
      },
    });
  });

  test("order migrations create orders and order_items with plain productId reference and no products table", () => {
    const { sqlite, db } = createOrdersDatabase(":memory:");
    openDatabases.push(sqlite);

    migrate(db, { migrationsFolder: resolve(import.meta.dir, "..", "drizzle") });

    const tables = sqlite
      .query("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
      .all() as Array<{ name: string }>;
    const tableNames = tables.map((row) => row.name);

    expect(tableNames).toContain("orders");
    expect(tableNames).toContain("order_items");
    expect(tableNames).not.toContain("products");

    const fks = sqlite
      .query("PRAGMA foreign_key_list(order_items)")
      .all() as Array<{ table: string; from: string; to: string }>;
    expect(fks).toHaveLength(1);
    expect(fks[0]?.table).toBe("orders");
    expect(fks[0]?.from).toBe("order_id");
    expect(fks[0]?.to).toBe("id");

    db.insert(schema.orders)
      .values({
        id: "ord-1",
        ownerId: "buyer-01",
        status: "pending",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      })
      .run();

    db.insert(schema.orderItems)
      .values({
        id: "item-1",
        orderId: "ord-1",
        productId: "pen-01",
        productNameSnapshot: "ปากกาลูกลื่น",
        unitPriceCents: 12900,
        quantity: 2,
      })
      .run();

    const items = db.select().from(schema.orderItems).all();
    expect(items).toHaveLength(1);
    expect(items[0]?.productId).toBe("pen-01");
  });

  test("order source files never import or open catalog service", async () => {
    const files = ["config.ts", "app.ts", "index.ts", "db/schema.ts", "db/client.ts"];
    for (const relPath of files) {
      const text = await Bun.file(resolve(import.meta.dir, "..", "src", relPath)).text();
      expect(text).not.toContain("services/catalog");
      expect(text).not.toContain("catalog.sqlite");
    }
  });
});

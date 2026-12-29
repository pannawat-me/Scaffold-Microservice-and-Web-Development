import type { Database } from "bun:sqlite";
import { Elysia, t } from "elysia";
import { ordersConfig } from "./config";
import { getOrdersDb, probeOrdersDatabase } from "./db/client";

const OrdersHealthOkSchema = t.Object({
  status: t.Literal("ok"),
  service: t.Literal("orders"),
  database: t.Literal("orders.sqlite"),
  checks: t.Object({
    database: t.Literal("ok"),
  }),
});

const OrdersHealthErrorSchema = t.Object({
  status: t.Literal("error"),
  service: t.Literal("orders"),
  database: t.Literal("orders.sqlite"),
  checks: t.Object({
    database: t.Literal("error"),
  }),
});

/** Create the Order Service Elysia app exposing GET /health backed by SELECT 1. */
export function createOrdersApp(sqliteOverride?: Database) {
  let activeSqlite = sqliteOverride;
  const resolveSqlite = (): Database => {
    if (!activeSqlite) {
      activeSqlite = getOrdersDb().sqlite;
    }
    return activeSqlite;
  };

  return new Elysia({ name: "orders-service" }).get(
    "/health",
    ({ set }) => {
      const ready = probeOrdersDatabase(resolveSqlite());
      if (!ready) {
        set.status = 503;
        return {
          status: "error" as const,
          service: ordersConfig.serviceName,
          database: ordersConfig.databaseName,
          checks: { database: "error" as const },
        };
      }

      return {
        status: "ok" as const,
        service: ordersConfig.serviceName,
        database: ordersConfig.databaseName,
        checks: { database: "ok" as const },
      };
    },
    {
      response: {
        200: OrdersHealthOkSchema,
        503: OrdersHealthErrorSchema,
      },
    },
  );
}

export const app = createOrdersApp();

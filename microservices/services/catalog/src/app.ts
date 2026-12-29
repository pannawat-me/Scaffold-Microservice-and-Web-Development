import type { Database } from "bun:sqlite";
import { Elysia, t } from "elysia";
import { catalogConfig } from "./config";
import { getCatalogDb, probeCatalogDatabase } from "./db/client";

const CatalogHealthOkSchema = t.Object({
  status: t.Literal("ok"),
  service: t.Literal("catalog"),
  database: t.Literal("catalog.sqlite"),
  checks: t.Object({
    database: t.Literal("ok"),
  }),
});

const CatalogHealthErrorSchema = t.Object({
  status: t.Literal("error"),
  service: t.Literal("catalog"),
  database: t.Literal("catalog.sqlite"),
  checks: t.Object({
    database: t.Literal("error"),
  }),
});

/** Create the Catalog Service Elysia app exposing GET /health backed by SELECT 1. */
export function createCatalogApp(sqliteOverride?: Database) {
  let activeSqlite = sqliteOverride;
  const resolveSqlite = (): Database => {
    if (!activeSqlite) {
      activeSqlite = getCatalogDb().sqlite;
    }
    return activeSqlite;
  };

  return new Elysia({ name: "catalog-service" }).get(
    "/health",
    ({ set }) => {
      const ready = probeCatalogDatabase(resolveSqlite());
      if (!ready) {
        set.status = 503;
        return {
          status: "error" as const,
          service: catalogConfig.serviceName,
          database: catalogConfig.databaseName,
          checks: { database: "error" as const },
        };
      }

      return {
        status: "ok" as const,
        service: catalogConfig.serviceName,
        database: catalogConfig.databaseName,
        checks: { database: "ok" as const },
      };
    },
    {
      response: {
        200: CatalogHealthOkSchema,
        503: CatalogHealthErrorSchema,
      },
    },
  );
}

export const app = createCatalogApp();

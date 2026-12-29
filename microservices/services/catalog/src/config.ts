import { resolve } from "node:path";

export type CatalogConfig = {
  serviceName: "catalog";
  port: number;
  databasePath: string;
  databaseName: "catalog.sqlite";
};

function parsePort(rawPort: string | undefined, defaultPort: number): number {
  if (rawPort === undefined || rawPort.trim() === "") {
    return defaultPort;
  }
  const parsed = Number(rawPort);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    throw new Error(`Invalid catalog port: ${rawPort}`);
  }
  return parsed;
}

/** Load Catalog Service configuration with default port 3101 and isolated catalog.sqlite path. */
export function loadCatalogConfig(): CatalogConfig {
  const defaultDatabasePath = resolve(import.meta.dir, "..", "data", "catalog.sqlite");
  const databasePath =
    Bun.env.CATALOG_DATABASE_PATH ?? Bun.env.DATABASE_PATH ?? defaultDatabasePath;

  return {
    serviceName: "catalog",
    port: parsePort(Bun.env.CATALOG_PORT ?? Bun.env.PORT, 3101),
    databasePath,
    databaseName: "catalog.sqlite",
  };
}

export const catalogConfig = loadCatalogConfig();

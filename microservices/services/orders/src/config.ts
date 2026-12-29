import { resolve } from "node:path";

export type OrdersConfig = {
  serviceName: "orders";
  port: number;
  databasePath: string;
  databaseName: "orders.sqlite";
};

function parsePort(rawPort: string | undefined, defaultPort: number): number {
  if (rawPort === undefined || rawPort.trim() === "") {
    return defaultPort;
  }
  const parsed = Number(rawPort);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    throw new Error(`Invalid orders port: ${rawPort}`);
  }
  return parsed;
}

/** Load Order Service configuration with default port 3102 and isolated orders.sqlite path. */
export function loadOrdersConfig(): OrdersConfig {
  const defaultDatabasePath = resolve(import.meta.dir, "..", "data", "orders.sqlite");
  const databasePath =
    Bun.env.ORDERS_DATABASE_PATH ?? Bun.env.DATABASE_PATH ?? defaultDatabasePath;

  return {
    serviceName: "orders",
    port: parsePort(Bun.env.ORDERS_PORT ?? Bun.env.PORT, 3102),
    databasePath,
    databaseName: "orders.sqlite",
  };
}

export const ordersConfig = loadOrdersConfig();

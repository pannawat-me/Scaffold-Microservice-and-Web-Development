import { app } from "./app";
import { ordersConfig } from "./config";
import { getOrdersDb } from "./db/client";

if (import.meta.main) {
  getOrdersDb();
  app.listen(ordersConfig.port);
  console.log(
    `${ordersConfig.serviceName} service listening at http://localhost:${ordersConfig.port}`,
  );
}

export default app;

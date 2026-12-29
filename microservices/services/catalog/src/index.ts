import { app } from "./app";
import { catalogConfig } from "./config";
import { getCatalogDb } from "./db/client";

if (import.meta.main) {
  getCatalogDb();
  app.listen(catalogConfig.port);
  console.log(
    `${catalogConfig.serviceName} service listening at http://localhost:${catalogConfig.port}`,
  );
}

export default app;

import { resolve } from "node:path";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: resolve(import.meta.dir, "src/db/schema.ts"),
  out: resolve(import.meta.dir, "drizzle"),
  dbCredentials: {
    url: resolve(import.meta.dir, "data/catalog.sqlite"),
  },
});

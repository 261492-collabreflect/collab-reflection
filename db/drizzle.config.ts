import { defineConfig } from "drizzle-kit";
import { databaseUrl, loadRootEnv } from "./src/env.ts";

loadRootEnv();

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/schema.ts",
  out: "./migrations",
  casing: "snake_case",
  dbCredentials: { url: databaseUrl() },
  verbose: true,
  strict: true,
});

import { createDb } from "@collab/db";
import Debug from "debug";
import { createApp } from "./app.ts";
import { env } from "./env.ts";

const debug = Debug("collab:server");

const { db, close } = createDb(env.databaseUrl);
const app = createApp({
  db,
  corsOrigins: env.corsOrigins,
  isDev: env.NODE_ENV === "development",
  auth: {
    sessionTtlMs: env.SESSION_TTL_HOURS * 60 * 60 * 1000,
    secureCookie: env.NODE_ENV === "production",
    devLogin: env.DEV_LOGIN,
  },
});
if (env.DEV_LOGIN) console.log("DEV_LOGIN เปิดอยู่: POST /api/auth/dev-login ใช้ได้");

const server = app.listen(env.PORT, () => {
  console.log(`backend: http://localhost:${env.PORT}/api/health`);
});

// ปิด connection DB ให้เรียบร้อยตอนหยุด server (Ctrl+C / docker stop)
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => {
    debug(`${signal}: shutting down`);
    server.close(() => void close().finally(() => process.exit(0)));
  });
}

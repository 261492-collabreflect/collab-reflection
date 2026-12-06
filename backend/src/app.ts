import type { Db } from "@collab/db";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { loadSession } from "./middlewares/auth.ts";
import { errorHandler, notFound } from "./middlewares/error-handler.ts";
import { authRouter, type AuthOptions } from "./routes/auth.ts";
import { healthRouter } from "./routes/health.ts";
import { usersRouter } from "./routes/users.ts";
import { createDbAuthStore } from "./services/auth-store.ts";

type AppDeps = {
  db: Db;
  corsOrigins: string[];
  isDev?: boolean;
  /** ค่าของระบบ login ไม่ใส่ = ใช้ DB จริง, session 7 วัน, cookie ไม่ Secure, ปิด dev-login */
  auth?: Partial<AuthOptions>;
};

/** สร้าง express app (แยกจาก index.ts เพื่อให้ test เรียกได้โดยไม่ต้องเปิดพอร์ต) */
export function createApp({ db, corsOrigins, isDev = false, auth = {} }: AppDeps) {
  const authOptions: AuthOptions = {
    store: auth.store ?? createDbAuthStore(db),
    sessionTtlMs: auth.sessionTtlMs ?? 7 * 24 * 60 * 60 * 1000,
    secureCookie: auth.secureCookie ?? false,
    devLogin: auth.devLogin ?? false,
  };

  const app = express();

  app.use(helmet());
  app.use(cors({ origin: corsOrigins, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  if (isDev) app.use(morgan("dev"));

  // ทุก route อยู่ใต้ /api (frontend เรียก /api/... ผ่าน vite proxy)
  // loadSession ใส่ req.user ให้ทุก route ถ้ามี cookie ที่ยังไม่หมดอายุ
  const api = express.Router();
  api.use(loadSession(authOptions.store));
  api.use("/health", healthRouter(db));
  api.use("/auth", authRouter(authOptions));
  api.use("/users", usersRouter(db));
  // เพิ่ม resource ใหม่: สร้างไฟล์ใน routes/ แล้ว mount ตรงนี้

  app.use("/api", api);
  app.use(notFound);
  app.use(errorHandler(isDev));
  return app;
}

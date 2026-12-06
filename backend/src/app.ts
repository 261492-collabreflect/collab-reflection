import type { Db } from "@collab/db";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { errorHandler, notFound } from "./middlewares/error-handler.ts";
import { healthRouter } from "./routes/health.ts";
import { usersRouter } from "./routes/users.ts";

type AppDeps = {
  db: Db;
  corsOrigins: string[];
  isDev?: boolean;
};

/** สร้าง express app (แยกจาก index.ts เพื่อให้ test เรียกได้โดยไม่ต้องเปิดพอร์ต) */
export function createApp({ db, corsOrigins, isDev = false }: AppDeps) {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: corsOrigins, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  if (isDev) app.use(morgan("dev"));

  // ทุก route อยู่ใต้ /api (frontend เรียก /api/... ผ่าน vite proxy)
  const api = express.Router();
  api.use("/health", healthRouter(db));
  api.use("/users", usersRouter(db));
  // เพิ่ม resource ใหม่: สร้างไฟล์ใน routes/ แล้ว mount ตรงนี้

  app.use("/api", api);
  app.use(notFound);
  app.use(errorHandler(isDev));
  return app;
}

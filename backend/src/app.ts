import type { Db } from "@collab/db";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { loadSession } from "./middlewares/auth.ts";
import { errorHandler, notFound } from "./middlewares/error-handler.ts";
import { requestContext } from "./middlewares/request-context.ts";
import { authRouter, type AuthOptions } from "./routes/auth.ts";
import { coursesRouter } from "./routes/courses.ts";
import { healthRouter } from "./routes/health.ts";
import { usersRouter } from "./routes/users.ts";
import { groupsRouter } from "./routes/groups.ts";
import { submissionsRouter } from "./routes/submissions.ts";
import { createDbAuthStore } from "./services/auth-store.ts";

type AppDeps = {
  db: Db;
  corsOrigins: string[];
  isDev?: boolean;
  /** ค่าของระบบ login ไม่ใส่ = ใช้ DB จริง, session 7 วัน, cookie ไม่ Secure */
  auth?: Partial<AuthOptions>;
};

/** สร้าง express app (แยกจาก index.ts เพื่อให้ test เรียกได้โดยไม่ต้องเปิดพอร์ต) */
export function createApp({ db, corsOrigins, isDev = false, auth = {} }: AppDeps) {
  const authOptions: AuthOptions = {
    store: auth.store ?? createDbAuthStore(db),
    sessionTtlMs: auth.sessionTtlMs ?? 7 * 24 * 60 * 60 * 1000,
    secureCookie: auth.secureCookie ?? false,
  };

  const app = express();

  app.use(requestContext);
  morgan.token("request-id", (req) => (req as typeof req & { requestId: string }).requestId);
  morgan.token("path", (req) => req.url?.split("?")[0] ?? "-");
  app.use(helmet());
  app.use(cors({ origin: corsOrigins, credentials: true, exposedHeaders: ["x-request-id"] }));
  app.use(
    morgan(":request-id :method :path :status :response-time ms", {
      skip: (_req, res) => !isDev && res.statusCode < 400,
    }),
  );
  app.use(express.json({ limit: "1mb" }));

  // ทุก route อยู่ใต้ /api (frontend เรียก /api/... ผ่าน vite proxy)
  // loadSession ใส่ req.user ให้ทุก route ถ้ามี cookie ที่ยังไม่หมดอายุ
  const api = express.Router();
  api.use(loadSession(authOptions.store));
  api.use("/health", healthRouter(db));
  api.use("/auth", authRouter(authOptions));
  api.use("/users", usersRouter(db));
  api.use("/courses", coursesRouter(db));
  api.use("/courses", groupsRouter(db));
  api.use("/courses", submissionsRouter(db));

  app.use("/api", api);
  app.use(notFound);
  app.use(errorHandler(isDev));
  return app;
}

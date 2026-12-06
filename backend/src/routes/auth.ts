// login / logout / ผู้ใช้ปัจจุบัน (B-06)
// TODO (B-05): GET /login และ /callback ของ CMU OAuth เรียก startSession() ตอน login สำเร็จ
// TODO (B-09): POST /dev-login (เปิดด้วย env flag เท่านั้น) ก็ใช้ startSession() เหมือนกัน
import { Router, type Response } from "express";
import { ok } from "../lib/http.ts";
import {
  hashSessionToken,
  newSessionToken,
  readCookie,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "../lib/session.ts";
import { requireAuth } from "../middlewares/auth.ts";
import type { AuthStore } from "../services/auth-store.ts";
import { toUserDto } from "./users.ts";

export type AuthOptions = {
  store: AuthStore;
  /** อายุ session (มิลลิวินาที) */
  sessionTtlMs: number;
  /** cookie แบบ Secure (HTTPS เท่านั้น) */
  secureCookie: boolean;
};

/** สร้าง session ใหม่ของ userId แล้วตั้ง cookie cr_session ใน response */
export async function startSession(res: Response, options: AuthOptions, userId: string) {
  const token = newSessionToken();
  const expiresAt = new Date(Date.now() + options.sessionTtlMs);
  await options.store.createSession(userId, hashSessionToken(token), expiresAt);
  res.cookie(
    SESSION_COOKIE,
    token,
    sessionCookieOptions(options.secureCookie, options.sessionTtlMs),
  );
}

export function authRouter(options: AuthOptions) {
  const { store, secureCookie } = options;
  const router = Router();

  // GET /api/auth/me
  router.get("/me", requireAuth, (req, res) => {
    ok(res, toUserDto(req.user!));
  });

  // POST /api/auth/logout (ไม่ได้ login อยู่ก็ตอบ 200 เหมือนกัน)
  router.post("/logout", async (req, res) => {
    const token = readCookie(req.headers.cookie, SESSION_COOKIE);
    if (token) await store.deleteSession(hashSessionToken(token));
    res.clearCookie(SESSION_COOKIE, sessionCookieOptions(secureCookie));
    ok(res, null, "ออกจากระบบแล้ว");
  });

  return router;
}

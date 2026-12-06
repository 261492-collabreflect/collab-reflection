// login / logout / ผู้ใช้ปัจจุบัน (B-06) และ dev-login (B-09)
// TODO (B-05): GET /login และ /callback ของ CMU OAuth ใช้ startSession() ด้านล่างตอน login สำเร็จ
import { Router, type Response } from "express";
import { z } from "zod";
import { HttpError, ok } from "../lib/http.ts";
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
  /** เปิด POST /dev-login */
  devLogin: boolean;
};

const devLoginBody = z.object({
  cmuAccount: z
    .string("กรุณาระบุ cmuAccount")
    .trim()
    .toLowerCase()
    .pipe(z.email("cmuAccount ต้องเป็นอีเมล")),
});

export function authRouter({ store, sessionTtlMs, secureCookie, devLogin }: AuthOptions) {
  const router = Router();

  /** สร้าง session ใหม่แล้วตั้ง cookie (ใช้ทั้ง dev-login และ OAuth callback) */
  async function startSession(res: Response, userId: string) {
    const token = newSessionToken();
    const expiresAt = new Date(Date.now() + sessionTtlMs);
    await store.createSession(userId, hashSessionToken(token), expiresAt);
    res.cookie(SESSION_COOKIE, token, sessionCookieOptions(secureCookie, sessionTtlMs));
  }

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

  // POST /api/auth/dev-login: มีเฉพาะเมื่อ DEV_LOGIN=true (ไม่เปิด = 404 เหมือนไม่มี route)
  if (devLogin) {
    router.post("/dev-login", async (req, res) => {
      const { cmuAccount } = devLoginBody.parse(req.body);
      const user = await store.findUserByCmuAccount(cmuAccount);
      if (!user) throw new HttpError(404, "ไม่พบผู้ใช้นี้ในระบบ ลองรัน pnpm db:seed");
      await startSession(res, user.id);
      ok(res, toUserDto(user), "เข้าสู่ระบบแล้ว (dev)");
    });
  }

  return router;
}

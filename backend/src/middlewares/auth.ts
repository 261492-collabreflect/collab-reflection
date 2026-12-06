import type { User } from "@collab/db";
import type { RequestHandler } from "express";
import { HttpError } from "../lib/http.ts";
import { hashSessionToken, readCookie, SESSION_COOKIE } from "../lib/session.ts";
import type { AuthStore } from "../services/auth-store.ts";

// บทบาทในวิชา (อาจารย์/นักศึกษา) อยู่ที่ตาราง enrollments: ทำเป็น requireCourseRole (B-10)

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

/**
 * อ่าน cookie cr_session แล้วใส่ req.user (ใส่ไว้หน้า route ทุกตัวใน app.ts แล้ว)
 * ไม่มี cookie / หมดอายุ = ไม่ใส่ req.user เฉยๆ ไม่ error (route ไหนต้อง login ใช้ requireAuth)
 */
export function loadSession(store: AuthStore): RequestHandler {
  return async (req, _res, next) => {
    const token = readCookie(req.headers.cookie, SESSION_COOKIE);
    if (token) req.user = await store.findSessionUser(hashSessionToken(token), new Date());
    next();
  };
}

/** ใช้กับ route ที่ต้อง login */
export const requireAuth: RequestHandler = (req, _res, next) => {
  if (!req.user) return next(new HttpError(401, "กรุณาเข้าสู่ระบบ"));
  next();
};

/** ใช้กับ route ของแอดมินทั้งระบบ (users.isAdmin) */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (!req.user) return next(new HttpError(401, "กรุณาเข้าสู่ระบบ"));
  if (!req.user.isAdmin) return next(new HttpError(403, "ไม่มีสิทธิ์เข้าถึง"));
  next();
};

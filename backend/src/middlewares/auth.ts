import type { User } from "@collab/db";
import type { UserRole } from "@collab/shared";
import type { RequestHandler } from "express";
import { HttpError } from "../lib/http.ts";

// TODO: ยังไม่มีระบบ login ตอนทำ (เช่น CMU OAuth + cookie JWT) ให้ middleware authenticate
// อ่าน session แล้วใส่ req.user ส่วน requireRole ด้านล่างใช้ต่อได้เลย

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

/** ใช้กับ route ที่ต้อง login และต้องเป็น role ที่กำหนด เช่น requireRole("admin") */
export function requireRole(...roles: UserRole[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) return next(new HttpError(401, "กรุณาเข้าสู่ระบบ"));
    if (!roles.includes(req.user.role)) return next(new HttpError(403, "ไม่มีสิทธิ์เข้าถึง"));
    next();
  };
}

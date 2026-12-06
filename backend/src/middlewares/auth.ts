import type { User } from "@collab/db";
import type { RequestHandler } from "express";
import { HttpError } from "../lib/http.ts";

// TODO (B-05/B-06): ตอนทำ login ให้ middleware authenticate อ่าน session แล้วใส่ req.user
// ส่วน requireAdmin ด้านล่างใช้ต่อได้เลย
// บทบาทในวิชา (อาจารย์/นักศึกษา) อยู่ที่ตาราง enrollments: ทำเป็น requireCourseRole (B-10)

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

/** ใช้กับ route ของแอดมินทั้งระบบ (users.isAdmin) */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (!req.user) return next(new HttpError(401, "กรุณาเข้าสู่ระบบ"));
  if (!req.user.isAdmin) return next(new HttpError(403, "ไม่มีสิทธิ์เข้าถึง"));
  next();
};

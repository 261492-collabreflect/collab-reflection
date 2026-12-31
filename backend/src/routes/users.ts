// ตัวอย่าง resource 1 ตัว: ใช้เป็นแบบตอนเพิ่ม route ใหม่
// - ตรวจ input ด้วย zod (ผิด = 400 อัตโนมัติจาก error handler)
// - ส่งออกเป็น DTO จาก @collab/shared ไม่ส่ง row ของ DB ตรงๆ
// - error ที่มี status ใช้ HttpError, ข้อความเป็นภาษาไทย (frontend แสดงได้เลย)
import { asc, eq, users, type Db, type User } from "@collab/db";
import type { UserDto } from "@collab/shared";
import { Router } from "express";
import { z } from "zod";
import { HttpError, ok } from "../lib/http.ts";
import { requireAdmin } from "../middlewares/auth.ts";

const idParams = z.object({ id: z.uuid("รหัสผู้ใช้ไม่ถูกต้อง") });

export function toUserDto(u: User): UserDto {
  return {
    id: u.id,
    cmuAccount: u.cmuAccount,
    studentId: u.studentId,
    firstnameTh: u.firstnameTh,
    lastnameTh: u.lastnameTh,
    firstnameEn: u.firstnameEn,
    lastnameEn: u.lastnameEn,
    accountType: u.accountType,
    isAdmin: u.isAdmin,
    firstLoginAt: u.firstLoginAt?.toISOString() ?? null,
    lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
    createdAt: u.createdAt.toISOString(),
  };
}

export function usersRouter(db: Db) {
  const router = Router();

  // GET /api/users
  router.get("/", requireAdmin, async (_req, res) => {
    const rows = await db.select().from(users).orderBy(asc(users.createdAt));
    ok(res, rows.map(toUserDto));
  });

  // GET /api/users/:id
  router.get("/:id", requireAdmin, async (req, res) => {
    const { id } = idParams.parse(req.params);
    const [row] = await db.select().from(users).where(eq(users.id, id));
    if (!row) throw new HttpError(404, "ไม่พบผู้ใช้");
    ok(res, toUserDto(row));
  });

  return router;
}

import { createHash, randomBytes } from "node:crypto";
import type { CookieOptions } from "express";

export const SESSION_COOKIE = "cr_session";

/** token สุ่ม 256 bit ใส่ใน cookie (ตัวจริงอยู่แค่ใน browser) */
export function newSessionToken() {
  return randomBytes(32).toString("base64url");
}

/** ค่าที่เก็บใน DB: SHA-256 ของ token (hex 64 ตัว) */
export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function sessionCookieOptions(secure: boolean, maxAgeMs?: number): CookieOptions {
  return {
    httpOnly: true, // JavaScript ในหน้าเว็บอ่าน cookie นี้ไม่ได้
    secure, // ส่งผ่าน HTTPS เท่านั้น (เปิดเมื่อ NODE_ENV=production)
    sameSite: "lax", // กันเว็บอื่นส่ง POST มาพร้อม cookie (CSRF) แต่ยังกลับจาก OAuth ได้
    path: "/",
    ...(maxAgeMs === undefined ? {} : { maxAge: maxAgeMs }),
  };
}

/** อ่านค่า cookie ตัวเดียวจาก header (ไม่ต้องลง cookie-parser) */
export function readCookie(header: string | undefined, name: string) {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    if (part.slice(0, i).trim() !== name) continue;
    try {
      return decodeURIComponent(part.slice(i + 1).trim());
    } catch {
      return undefined;
    }
  }
  return undefined;
}

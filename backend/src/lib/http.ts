import type { ApiResponse } from "@collab/shared";
import type { Response } from "express";

/** error ที่ตั้ง status เองได้ เช่น throw new HttpError(404, "ไม่พบผู้ใช้") */
export class HttpError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.name = "HttpError";
    this.statusCode = statusCode;
  }
}

/** ส่ง response สำเร็จในรูปแบบเดียวกันทุก route: { msg, data } */
export function ok<T>(res: Response, data: T, msg = "ok", status = 200) {
  const body: ApiResponse<T> = { msg, data };
  return res.status(status).json(body);
}

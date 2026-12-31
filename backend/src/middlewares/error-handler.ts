import type { ApiError } from "@collab/shared";
import Debug from "debug";
import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { HttpError } from "../lib/http.ts";

const debug = Debug("collab:error");

// ห้ามส่งข้อความ error ของ DB กลับ client (เปิดเผยชื่อ table/column)
const PG_MESSAGE: Record<string, string> = {
  "23505": "ข้อมูลนี้มีอยู่แล้วในระบบ",
  "23503": "อ้างอิงข้อมูลที่ไม่มีอยู่จริง",
  "23502": "ข้อมูลไม่ครบตามที่กำหนด",
  "22P02": "รูปแบบข้อมูลไม่ถูกต้อง",
};

function pgCode(err: unknown): string | undefined {
  const e = err as { code?: unknown; cause?: { code?: unknown } };
  if (typeof e?.code === "string") return e.code;
  if (typeof e?.cause?.code === "string") return e.cause.code;
  return undefined;
}

export const notFound: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, `ไม่พบ ${req.method} ${req.path}`));
};

export function errorHandler(isDev: boolean): ErrorRequestHandler {
  return (err, req, res, _next) => {
    let status = 500;
    let message = "เกิดข้อผิดพลาดในระบบ";

    if (err instanceof HttpError) {
      status = err.statusCode;
      message = err.message;
    } else if (err instanceof ZodError) {
      status = 400;
      const issue = err.issues[0];
      message = issue ? `${issue.path.join(".") || "ข้อมูล"}: ${issue.message}` : "ข้อมูลไม่ถูกต้อง";
    } else if (err?.type === "entity.parse.failed") {
      status = 400;
      message = "รูปแบบ JSON ไม่ถูกต้อง";
    } else if (err?.type === "entity.too.large") {
      status = 413;
      message = "ข้อมูลที่ส่งมามีขนาดใหญ่เกินไป";
    } else if (pgCode(err) || err?.name === "DrizzleQueryError") {
      const code = pgCode(err);
      status = 400;
      message = (code && PG_MESSAGE[code]) || "คำขอไม่ถูกต้อง";
      // ห้าม log message ของ DB error ตรงๆ เพราะ drizzle แนบค่า params (ข้อมูลผู้ใช้) มาด้วย
      debug(`DB error ${code ?? err.name} on ${req.method} ${req.path}`);
    } else {
      console.error(err);
    }

    const body: ApiError & { stack?: string } = { message, type: err?.name ?? "Error" };
    if (isDev && status === 500 && err instanceof Error) body.stack = err.stack;
    res.status(status).json(body);
  };
}

// test ที่ไม่ต้องใช้ DB จริง: ส่ง db ปลอมเข้า createApp
import type { Db } from "@collab/db";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.ts";

const fakeDb = {} as Db;
const app = createApp({ db: fakeDb, corsOrigins: ["http://localhost:5173"] });

describe("api", () => {
  it("route ที่ไม่มีอยู่ ตอบ 404 รูปแบบ { message, type }", async () => {
    const res = await request(app).get("/api/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ message: "ไม่พบ GET /api/does-not-exist", type: "HttpError" });
  });

  it("id ผิดรูปแบบ ตอบ 400 จาก zod โดยไม่แตะ DB", async () => {
    const res = await request(app).get("/api/users/not-a-uuid");
    expect(res.status).toBe(400);
    expect(res.body.message).toContain("รหัสผู้ใช้ไม่ถูกต้อง");
  });
});

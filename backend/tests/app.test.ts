// test ที่ไม่ต้องใช้ DB จริง: ส่ง db ปลอมเข้า createApp
import type { Db, User } from "@collab/db";
import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.ts";
import { errorHandler } from "../src/middlewares/error-handler.ts";

const fakeDb = {} as Db;
const admin: User = {
  id: crypto.randomUUID(),
  cmuAccount: "admin@cmu.ac.th",
  studentId: null,
  firstnameTh: null,
  lastnameTh: null,
  firstnameEn: null,
  lastnameEn: null,
  accountType: "MISEmpAcc",
  isAdmin: true,
  externalId: null,
  firstLoginAt: null,
  lastLoginAt: null,
  createdAt: new Date(),
};
const app = createApp({
  db: fakeDb,
  corsOrigins: ["http://localhost:5173"],
  auth: {
    store: {
      async findUserByCmuAccount() {
        return admin;
      },
      async createSession() {},
      async findSessionUser() {
        return admin;
      },
      async deleteSession() {},
    },
  },
});

describe("api", () => {
  it("route ที่ไม่มีอยู่ ตอบ 404 รูปแบบ { message, type }", async () => {
    const res = await request(app).get("/api/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ message: "ไม่พบ GET /api/does-not-exist", type: "HttpError" });
  });

  it("id ผิดรูปแบบ ตอบ 400 จาก zod โดยไม่แตะ DB", async () => {
    const res = await request(app).get("/api/users/not-a-uuid").set("Cookie", "cr_session=test");
    expect(res.status).toBe(400);
    expect(res.body.message).toContain("รหัสผู้ใช้ไม่ถูกต้อง");
  });

  it("echoes a valid request id and replaces malformed request ids", async () => {
    const valid = await request(app).get("/api/does-not-exist").set("x-request-id", "trace_123");
    expect(valid.headers["x-request-id"]).toBe("trace_123");

    const invalid = await request(app).get("/api/does-not-exist").set("x-request-id", "bad id");
    expect(invalid.headers["x-request-id"]).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
  });

  it("keeps 500 responses in the documented error shape", async () => {
    const errorApp = express();
    errorApp.get("/error", () => {
      throw new Error("internal details");
    });
    errorApp.use(errorHandler());

    const res = await request(errorApp).get("/error");
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ message: "เกิดข้อผิดพลาดในระบบ", type: "Error" });
  });
});

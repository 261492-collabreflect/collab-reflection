// test ระบบ session โดยใช้ AuthStore ในหน่วยความจำแทน DB
import type { Db, User } from "@collab/db";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.ts";
import { hashSessionToken, SESSION_COOKIE } from "../src/lib/session.ts";
import type { AuthStore } from "../src/services/auth-store.ts";

function makeUser(overrides: Partial<User>): User {
  return {
    id: crypto.randomUUID(),
    cmuAccount: "student1@cmu.ac.th",
    studentId: "000000001",
    firstnameTh: "นักศึกษา",
    lastnameTh: "หนึ่ง",
    firstnameEn: null,
    lastnameEn: null,
    accountType: "StdAcc",
    isAdmin: false,
    externalId: null,
    firstLoginAt: null,
    lastLoginAt: null,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    ...overrides,
  };
}

function memoryStore(users: User[]) {
  const sessions = new Map<string, { userId: string; expiresAt: Date }>();
  const store: AuthStore = {
    async findUserByCmuAccount(cmuAccount) {
      return users.find((u) => u.cmuAccount === cmuAccount);
    },
    async createSession(userId, tokenHash, expiresAt) {
      sessions.set(tokenHash, { userId, expiresAt });
    },
    async findSessionUser(tokenHash, now) {
      const s = sessions.get(tokenHash);
      if (!s || s.expiresAt <= now) return undefined;
      return users.find((u) => u.id === s.userId);
    },
    async deleteSession(tokenHash) {
      sessions.delete(tokenHash);
    },
  };
  return { store, sessions };
}

const student = makeUser({});
const admin = makeUser({ cmuAccount: "admin@cmu.ac.th", studentId: null, isAdmin: true });

function setup(
  options: { devLogin?: boolean; sessionTtlMs?: number; secureCookie?: boolean } = {},
) {
  const { store, sessions } = memoryStore([student, admin]);
  const app = createApp({
    db: {} as Db,
    corsOrigins: ["http://localhost:5173"],
    auth: { store, devLogin: true, ...options },
  });
  return { app, sessions };
}

/** ดึงค่า cookie cr_session จาก response */
function sessionCookie(res: request.Response) {
  const header = res.headers["set-cookie"] as unknown as string[] | undefined;
  return header?.find((c) => c.startsWith(`${SESSION_COOKIE}=`));
}

describe("auth", () => {
  it("ยังไม่ login: /me ตอบ 401", async () => {
    const { app } = setup();
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ message: "กรุณาเข้าสู่ระบบ", type: "HttpError" });
  });

  it("dev-login ได้ cookie HttpOnly แล้วใช้เรียก /me ได้", async () => {
    const { app, sessions } = setup();
    const login = await request(app)
      .post("/api/auth/dev-login")
      .send({ cmuAccount: " Student1@CMU.ac.th " });
    expect(login.status).toBe(200);
    expect(login.body.data.cmuAccount).toBe("student1@cmu.ac.th");

    const cookie = sessionCookie(login)!;
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    expect(cookie).toMatch(/Max-Age=/i);

    // DB เก็บแค่ hash ไม่เก็บ token ตัวจริง
    const token = cookie.split(";")[0]!.split("=")[1]!;
    expect(sessions.has(token)).toBe(false);
    expect(sessions.has(hashSessionToken(token))).toBe(true);

    const me = await request(app).get("/api/auth/me").set("Cookie", cookie);
    expect(me.status).toBe(200);
    expect(me.body.data.id).toBe(student.id);
  });

  it("cookie แบบ Secure เมื่อตั้ง secureCookie (production)", async () => {
    const { app } = setup({ secureCookie: true });
    const login = await request(app)
      .post("/api/auth/dev-login")
      .send({ cmuAccount: "student1@cmu.ac.th" });
    expect(sessionCookie(login)).toMatch(/Secure/);
  });

  it("logout แล้ว cookie เดิมใช้ไม่ได้", async () => {
    const { app, sessions } = setup();
    const login = await request(app)
      .post("/api/auth/dev-login")
      .send({ cmuAccount: "student1@cmu.ac.th" });
    const cookie = sessionCookie(login)!;

    const logout = await request(app).post("/api/auth/logout").set("Cookie", cookie);
    expect(logout.status).toBe(200);
    expect(sessions.size).toBe(0);

    const me = await request(app).get("/api/auth/me").set("Cookie", cookie);
    expect(me.status).toBe(401);
  });

  it("session หมดอายุแล้วใช้ไม่ได้", async () => {
    const { app } = setup({ sessionTtlMs: -1000 });
    const login = await request(app)
      .post("/api/auth/dev-login")
      .send({ cmuAccount: "student1@cmu.ac.th" });
    const me = await request(app).get("/api/auth/me").set("Cookie", sessionCookie(login)!);
    expect(me.status).toBe(401);
  });

  it("cookie ปลอมใช้ไม่ได้", async () => {
    const { app } = setup();
    const me = await request(app).get("/api/auth/me").set("Cookie", `${SESSION_COOKIE}=fake`);
    expect(me.status).toBe(401);
  });

  it("dev-login: ผู้ใช้ที่ไม่มีในระบบ 404, อีเมลผิดรูปแบบ 400", async () => {
    const { app } = setup();
    const missing = await request(app)
      .post("/api/auth/dev-login")
      .send({ cmuAccount: "nobody@cmu.ac.th" });
    expect(missing.status).toBe(404);

    const bad = await request(app).post("/api/auth/dev-login").send({ cmuAccount: "abc" });
    expect(bad.status).toBe(400);
  });

  it("ปิด DEV_LOGIN: ไม่มี route dev-login (404)", async () => {
    const { app } = setup({ devLogin: false });
    const res = await request(app)
      .post("/api/auth/dev-login")
      .send({ cmuAccount: "student1@cmu.ac.th" });
    expect(res.status).toBe(404);
    expect(sessionCookie(res)).toBeUndefined();
  });
});

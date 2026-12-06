// test ระบบ session (B-06) โดยใช้ AuthStore ในหน่วยความจำแทน DB
import type { Db, User } from "@collab/db";
import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.ts";
import { hashSessionToken, readCookie, SESSION_COOKIE } from "../src/lib/session.ts";
import { startSession, type AuthOptions } from "../src/routes/auth.ts";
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

function setup(overrides: Partial<AuthOptions> = {}) {
  const { store, sessions } = memoryStore([student]);
  const options: AuthOptions = {
    store,
    sessionTtlMs: 60 * 60 * 1000,
    secureCookie: false,
    ...overrides,
  };
  const app = createApp({ db: {} as Db, corsOrigins: ["http://localhost:5173"], auth: options });

  // แทน OAuth callback: route ทดสอบที่เรียก startSession ให้ student
  const loginApp = express();
  loginApp.post("/login", async (_req, res) => {
    await startSession(res, options, student.id);
    res.end();
  });

  return { app, loginApp, sessions };
}

/** ดึง cookie cr_session ทั้งบรรทัดจาก response */
function sessionCookie(res: request.Response) {
  const header = res.headers["set-cookie"] as unknown as string[] | undefined;
  return header?.find((c) => c.startsWith(`${SESSION_COOKIE}=`));
}

async function login(loginApp: express.Express) {
  const res = await request(loginApp).post("/login");
  return sessionCookie(res)!;
}

describe("session", () => {
  it("ยังไม่ login: /me ตอบ 401", async () => {
    const { app } = setup();
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ message: "กรุณาเข้าสู่ระบบ", type: "HttpError" });
  });

  it("startSession ตั้ง cookie HttpOnly แล้วใช้เรียก /me ได้", async () => {
    const { app, loginApp, sessions } = setup();
    const cookie = await login(loginApp);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    expect(cookie).toMatch(/Max-Age=3600/i);

    // DB เก็บแค่ hash ไม่เก็บ token ตัวจริง
    const token = readCookie(cookie.split(";")[0], SESSION_COOKIE)!;
    expect(sessions.has(token)).toBe(false);
    expect(sessions.has(hashSessionToken(token))).toBe(true);

    const me = await request(app).get("/api/auth/me").set("Cookie", cookie);
    expect(me.status).toBe(200);
    expect(me.body.data.id).toBe(student.id);
  });

  it("cookie แบบ Secure เมื่อตั้ง secureCookie (production)", async () => {
    const { loginApp } = setup({ secureCookie: true });
    expect(await login(loginApp)).toMatch(/Secure/);
  });

  it("logout แล้ว cookie เดิมใช้ไม่ได้", async () => {
    const { app, loginApp, sessions } = setup();
    const cookie = await login(loginApp);

    const logout = await request(app).post("/api/auth/logout").set("Cookie", cookie);
    expect(logout.status).toBe(200);
    expect(sessions.size).toBe(0);

    const me = await request(app).get("/api/auth/me").set("Cookie", cookie);
    expect(me.status).toBe(401);
  });

  it("session หมดอายุแล้วใช้ไม่ได้", async () => {
    const { app, loginApp } = setup({ sessionTtlMs: -1000 });
    const cookie = await login(loginApp);
    const me = await request(app).get("/api/auth/me").set("Cookie", cookie);
    expect(me.status).toBe(401);
  });

  it("cookie ปลอมใช้ไม่ได้", async () => {
    const { app } = setup();
    const me = await request(app).get("/api/auth/me").set("Cookie", `${SESSION_COOKIE}=fake`);
    expect(me.status).toBe(401);
  });
});

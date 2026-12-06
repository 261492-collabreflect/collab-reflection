// ค่าใน .env: กันไม่ให้เปิด dev-login บน production (B-09)
import { afterEach, describe, expect, it, vi } from "vitest";

const base = {
  POSTGRES_APP_USER: "appuser",
  POSTGRES_APP_PASSWORD: "pw",
  POSTGRES_HOST: "localhost",
  POSTGRES_PORT: "5432",
  POSTGRES_DB: "collab",
};

async function loadEnv(values: Record<string, string>) {
  vi.resetModules();
  for (const [k, v] of Object.entries({ ...base, ...values })) vi.stubEnv(k, v);
  return import("../src/env.ts");
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("env", () => {
  it("production + DEV_LOGIN=true เปิด server ไม่ได้", async () => {
    await expect(loadEnv({ NODE_ENV: "production", DEV_LOGIN: "true" })).rejects.toThrow(
      "ห้ามเปิด DEV_LOGIN",
    );
  });

  it("production ไม่ใส่ DEV_LOGIN = ปิด", async () => {
    const { env } = await loadEnv({ NODE_ENV: "production", DEV_LOGIN: "" });
    expect(env.DEV_LOGIN).toBe(false);
  });

  it("development เปิด DEV_LOGIN ได้", async () => {
    const { env } = await loadEnv({ NODE_ENV: "development", DEV_LOGIN: "true" });
    expect(env.DEV_LOGIN).toBe(true);
  });
});

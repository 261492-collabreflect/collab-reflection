import { databaseUrl, loadRootEnv } from "@collab/db";
import { z } from "zod";

loadRootEnv();

// ตรวจ env ตอนเปิด server ขาดหรือผิดรูปแบบ = เปิดไม่ขึ้น พร้อมบอกว่าตัวไหน
const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3001),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
  // อายุ session (ชั่วโมง) นับจากตอน login
  SESSION_TTL_HOURS: z.coerce.number().positive().default(168),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const lines = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`);
  throw new Error(`ค่าใน .env ไม่ถูกต้อง:\n${lines.join("\n")}`);
}

export const env = {
  ...parsed.data,
  corsOrigins: parsed.data.CORS_ORIGIN.split(",").map((s) => s.trim()),
  databaseUrl: databaseUrl(),
};

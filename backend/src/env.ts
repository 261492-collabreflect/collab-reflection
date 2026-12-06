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
  // เปิด POST /api/auth/dev-login (login โดยไม่ผ่าน OAuth) ใช้บนเครื่องเท่านั้น
  // ไม่ใส่ / เว้นว่าง = ปิด
  DEV_LOGIN: z
    .string()
    .optional()
    .transform((v) => v || "false")
    .pipe(z.stringbool()),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const lines = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`);
  throw new Error(`ค่าใน .env ไม่ถูกต้อง:\n${lines.join("\n")}`);
}
if (parsed.data.NODE_ENV === "production" && parsed.data.DEV_LOGIN) {
  throw new Error("ห้ามเปิด DEV_LOGIN ตอน NODE_ENV=production");
}

export const env = {
  ...parsed.data,
  corsOrigins: parsed.data.CORS_ORIGIN.split(",").map((s) => s.trim()),
  databaseUrl: databaseUrl(),
};

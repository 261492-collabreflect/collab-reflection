import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { config } from "dotenv";

/**
 * โหลด .env ที่ root ของ repo (ไฟล์เดียวใช้ทั้งโปรเจค)
 * pnpm รันสคริปต์โดยมี cwd เป็นโฟลเดอร์ของแพ็กเกจ เลยไล่ขึ้นไปหาจนเจอ
 * ถ้าไม่มีไฟล์ (เช่นตอน deploy ที่ส่ง env มาทาง container) ก็ใช้ process.env ตามเดิม
 */
export function loadRootEnv() {
  let dir = process.cwd();
  for (let i = 0; i < 4; i++) {
    const file = resolve(dir, ".env");
    if (existsSync(file)) {
      config({ path: file, quiet: true });
      return;
    }
    dir = resolve(dir, "..");
  }
}

/** connection string ของ user แอป (สิทธิ์จำกัด ไม่ใช่ superuser) */
export function databaseUrl(env: NodeJS.ProcessEnv = process.env) {
  const { POSTGRES_APP_USER, POSTGRES_APP_PASSWORD, POSTGRES_HOST, POSTGRES_PORT, POSTGRES_DB } =
    env;
  if (!POSTGRES_APP_USER || !POSTGRES_APP_PASSWORD || !POSTGRES_HOST || !POSTGRES_DB) {
    throw new Error(
      "ตั้งค่า DB ไม่ครบ: ต้องมี POSTGRES_APP_USER, POSTGRES_APP_PASSWORD, POSTGRES_HOST, POSTGRES_DB ใน .env",
    );
  }
  const user = encodeURIComponent(POSTGRES_APP_USER);
  const pass = encodeURIComponent(POSTGRES_APP_PASSWORD);
  return `postgres://${user}:${pass}@${POSTGRES_HOST}:${POSTGRES_PORT ?? 5432}/${POSTGRES_DB}`;
}

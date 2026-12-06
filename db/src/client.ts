import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.ts";

export type Db = ReturnType<typeof createDb>["db"];

/**
 * สร้าง connection ไป DB
 * max = จำนวน connection สูงสุดใน pool (10 พอสำหรับผู้ใช้หลักร้อยคน ถ้า query ไม่ช้า)
 */
export function createDb(url: string, options: { max?: number } = {}) {
  const sql = postgres(url, { max: options.max ?? 10 });
  const db = drizzle(sql, { schema, casing: "snake_case" });
  return { db, close: () => sql.end() };
}

// schema ของ DB ทั้งหมดอยู่ที่ไฟล์นี้ที่เดียว
// แก้แล้ว: pnpm db:generate (สร้างไฟล์ migration) -> pnpm db:migrate (ใช้กับ DB บนเครื่อง)
// แล้ว commit ทั้งไฟล์นี้และโฟลเดอร์ migrations ใน PR เดียวกัน
// ชื่อ field เขียน camelCase ใน TS แล้ว drizzle แปลงเป็น snake_case ใน DB ให้เอง (casing: "snake_case")
import { USER_ROLES } from "@collab/shared";
import { pgEnum, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", USER_ROLES);

const timestamps = {
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const users = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  // ใช้จับคู่บัญชีตอน login (CMU account) เก็บเป็นตัวพิมพ์เล็กเสมอ
  cmuAccount: varchar({ length: 255 }).notNull().unique("users_cmu_account_unique"),
  name: varchar({ length: 255 }).notNull(),
  role: userRoleEnum().notNull().default("student"),
  ...timestamps,
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

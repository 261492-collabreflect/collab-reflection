// ทุกอย่างที่ระบบ login ต้องอ่าน/เขียนใน DB อยู่ที่นี่
// route และ middleware เรียกผ่าน AuthStore เลยทดสอบด้วย store ในหน่วยความจำได้โดยไม่ต้องมี DB
import { and, eq, gt, lte, sessions, sql, users, type Db, type User } from "@collab/db";

export type AuthStore = {
  findUserByCmuAccount(cmuAccount: string): Promise<User | undefined>;
  /** สร้าง session ใหม่และบันทึกเวลา login ของผู้ใช้ */
  createSession(userId: string, tokenHash: string, expiresAt: Date): Promise<void>;
  /** ผู้ใช้ของ session ที่ยังไม่หมดอายุ */
  findSessionUser(tokenHash: string, now: Date): Promise<User | undefined>;
  deleteSession(tokenHash: string): Promise<void>;
};

export function createDbAuthStore(db: Db): AuthStore {
  return {
    async findUserByCmuAccount(cmuAccount) {
      const [user] = await db.select().from(users).where(eq(users.cmuAccount, cmuAccount));
      return user;
    },

    async createSession(userId, tokenHash, expiresAt) {
      const now = new Date();
      await db.transaction(async (tx) => {
        // เก็บกวาด session ที่หมดอายุแล้วของคนนี้ไปด้วย ตารางจะได้ไม่โตเรื่อยๆ
        await tx
          .delete(sessions)
          .where(and(eq(sessions.userId, userId), lte(sessions.expiresAt, now)));
        await tx.insert(sessions).values({ userId, tokenHash, expiresAt });
        await tx
          .update(users)
          // now() ใน transaction เดียวกันได้ค่าเดียวกัน (ส่ง Date เข้า sql`` ตรงๆ ไม่ได้)
          .set({
            lastLoginAt: sql`now()`,
            firstLoginAt: sql`coalesce(${users.firstLoginAt}, now())`,
          })
          .where(eq(users.id, userId));
      });
    },

    async findSessionUser(tokenHash, now) {
      const [row] = await db
        .select({ user: users })
        .from(sessions)
        .innerJoin(users, eq(users.id, sessions.userId))
        .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)));
      return row?.user;
    },

    async deleteSession(tokenHash) {
      await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
    },
  };
}

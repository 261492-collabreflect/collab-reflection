import type { AccountType } from "./enums.ts";

/** user ที่ส่งออกจาก API (ไม่มีข้อมูลภายในของ DB) */
export type UserDto = {
  id: string;
  cmuAccount: string;
  /** null = อาจารย์ / บุคลากร */
  studentId: string | null;
  firstnameTh: string | null;
  lastnameTh: string | null;
  firstnameEn: string | null;
  lastnameEn: string | null;
  accountType: AccountType | null;
  /** แอดมินของทั้งระบบ (บทบาทในแต่ละวิชาอยู่ที่ enrollment) */
  isAdmin: boolean;
  /** null = import แล้วยังไม่เคย login */
  firstLoginAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
};

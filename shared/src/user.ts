export const USER_ROLES = ["student", "instructor", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** user ที่ส่งออกจาก API (ไม่มีข้อมูลภายในของ DB) */
export type UserDto = {
  id: string;
  cmuAccount: string;
  name: string;
  role: UserRole;
  createdAt: string;
};

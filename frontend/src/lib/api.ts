import type { ApiError, ApiResponse } from "@collab/shared";
import axios from "axios";

// เรียก /api แบบ same-origin (dev ผ่าน vite proxy) browser จึงแนบ cookie ให้เอง
export const api = axios.create({ baseURL: "/api" });

/** GET แล้วคืนเฉพาะ data (backend ตอบ { msg, data } เสมอ) */
export async function getData<T>(url: string): Promise<T> {
  const res = await api.get<ApiResponse<T>>(url);
  return res.data.data;
}

/** ข้อความ error สำหรับแสดงผู้ใช้ (backend ส่ง message ภาษาไทยมาให้แล้ว) */
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError<ApiError>(err)) {
    const message = err.response?.data?.message;
    if (message) return message;
    return "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้";
  }
  return "เกิดข้อผิดพลาดที่ไม่รู้จัก";
}

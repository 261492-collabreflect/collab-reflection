/** response ที่สำเร็จทุกตัวของ backend */
export type ApiResponse<T> = {
  msg: string;
  data: T;
};

/** response ตอน error ทุกตัวของ backend (message เป็นภาษาไทย แสดงให้ผู้ใช้ได้เลย) */
export type ApiError = {
  message: string;
  type: string;
};

/** GET /api/health */
export type HealthData = {
  status: "ok";
  db: "up" | "down";
  time: string;
};

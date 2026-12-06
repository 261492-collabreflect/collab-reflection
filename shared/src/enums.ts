// ค่าของ enum ใน DB (db/src/schema.ts สร้าง pgEnum จากค่าพวกนี้)
// frontend ใช้ทำ dropdown / ป้ายภาษาไทยได้เลย เพิ่มค่าใหม่ที่นี่แล้ว pnpm db:generate

/** บทบาทในวิชา (ไม่ใช่บทบาททั้งระบบ แอดมินดูที่ users.isAdmin) */
export const ENROLLMENT_ROLES = ["instructor", "student"] as const;
export type EnrollmentRole = (typeof ENROLLMENT_ROLES)[number];

/** ประเภทบัญชี CMU: StdAcc = นักศึกษา, MISEmpAcc = บุคลากร */
export const ACCOUNT_TYPES = ["StdAcc", "MISEmpAcc"] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const QUESTION_TYPES = ["rating", "text"] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export const SUBMISSION_STATUSES = ["draft", "submitted"] as const;
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];

/** ที่มาของ flag: score_rule = เงื่อนไขคะแนน, ai = ปัญญาประดิษฐ์ */
export const FLAG_SOURCES = ["score_rule", "ai"] as const;
export type FlagSource = (typeof FLAG_SOURCES)[number];

/** score_condition ใช้กับ source = score_rule */
export const FLAG_CATEGORIES = [
  "profanity",
  "personal_attack",
  "negative_tone",
  "score_condition",
  "other",
] as const;
export type FlagCategory = (typeof FLAG_CATEGORIES)[number];

export const FLAG_SEVERITIES = ["low", "medium", "high"] as const;
export type FlagSeverity = (typeof FLAG_SEVERITIES)[number];

export const STUDENT_ACTIONS = ["pending", "edited", "ignored"] as const;
export type StudentAction = (typeof STUDENT_ACTIONS)[number];

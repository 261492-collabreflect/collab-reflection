// schema ของ DB ทั้งหมดอยู่ที่ไฟล์นี้ที่เดียว (ตาม ER ระยะที่ 1)
// แก้แล้ว: pnpm db:generate --name <ชื่อ> (สร้างไฟล์ migration) -> pnpm db:migrate (ใช้กับ DB บนเครื่อง)
// แล้ว commit ทั้งไฟล์นี้และโฟลเดอร์ migrations ใน PR เดียวกัน
// ชื่อ field เขียน camelCase ใน TS แล้ว drizzle แปลงเป็น snake_case ใน DB ให้เอง (casing: "snake_case")
// FK ทุกตัวเป็น ON DELETE NO ACTION (ลบแถวแม่ที่ยังมีลูกอ้างถึงไม่ได้)
import {
  ACCOUNT_TYPES,
  ENROLLMENT_ROLES,
  FLAG_CATEGORIES,
  FLAG_SEVERITIES,
  FLAG_SOURCES,
  QUESTION_TYPES,
  STUDENT_ACTIONS,
  SUBMISSION_STATUSES,
} from "@collab/shared";
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  integer,
  numeric,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

// ───────── Enums (ค่ามาจาก @collab/shared) ─────────
export const enrollmentRoleEnum = pgEnum("enrollment_role", ENROLLMENT_ROLES);
export const accountTypeEnum = pgEnum("account_type", ACCOUNT_TYPES);
export const questionTypeEnum = pgEnum("question_type", QUESTION_TYPES);
export const submissionStatusEnum = pgEnum("submission_status", SUBMISSION_STATUSES);
export const flagSourceEnum = pgEnum("flag_source", FLAG_SOURCES);
export const flagCategoryEnum = pgEnum("flag_category", FLAG_CATEGORIES);
export const flagSeverityEnum = pgEnum("flag_severity", FLAG_SEVERITIES);
export const studentActionEnum = pgEnum("student_action", STUDENT_ACTIONS);

const id = () => uuid().primaryKey().defaultRandom();
const timestamptz = () => timestamp({ withTimezone: true });
const createdAt = () => timestamptz().notNull().defaultNow();

// ───────── ตัวตนและวิชา ─────────

// ไม่มีรหัสผ่าน: login ผ่าน CMU OAuth แล้ว upsert ด้วย cmuAccount
export const users = pgTable("users", {
  id: id(),
  // จับคู่บัญชีตอน login เก็บเป็นตัวพิมพ์เล็กเสมอ
  cmuAccount: varchar().notNull().unique("users_cmu_account_unique"),
  // null = อาจารย์ / บุคลากร
  studentId: varchar().unique("users_student_id_unique"),
  firstnameTh: varchar(),
  lastnameTh: varchar(),
  firstnameEn: varchar(),
  lastnameEn: varchar(),
  accountType: accountTypeEnum(),
  // แอดมินของทั้งระบบ (บทบาทในแต่ละวิชาอยู่ที่ enrollments.role)
  isAdmin: boolean().notNull().default(false),
  // รหัสอ้างอิงจาก Mango Canvas (ใช้ระยะที่ 3)
  externalId: varchar(),
  // null = import แล้วยังไม่เคย login
  firstLoginAt: timestamptz(),
  lastLoginAt: timestamptz(),
  createdAt: createdAt(),
});

export const courses = pgTable(
  "courses",
  {
    id: id(),
    courseCode: varchar().notNull(), // เช่น 261497
    title: varchar().notNull(),
    section: varchar(),
    semester: smallint().notNull(), // 1, 2, 3 = ฤดูร้อน
    academicYear: smallint().notNull(), // พ.ศ.
    externalId: varchar(),
    createdBy: uuid().references(() => users.id),
    createdAt: createdAt(),
  },
  (t) => [
    // NULLS NOT DISTINCT: section ที่เป็น null ก็ถือว่าซ้ำกัน ไม่ต้องเช็คเองในโค้ด
    unique("courses_code_section_term_unique")
      .on(t.courseCode, t.section, t.semester, t.academicYear)
      .nullsNotDistinct(),
    check("courses_semester_check", sql`${t.semester} between 1 and 3`),
  ],
);

// บทบาทอยู่ระดับวิชา: requireCourseRole เช็คจากตารางนี้
export const enrollments = pgTable(
  "enrollments",
  {
    id: id(),
    courseId: uuid()
      .notNull()
      .references(() => courses.id),
    userId: uuid()
      .notNull()
      .references(() => users.id),
    role: enrollmentRoleEnum().notNull(),
    createdAt: createdAt(),
  },
  (t) => [unique("enrollments_course_id_user_id_unique").on(t.courseId, t.userId)],
);

// ───────── กลุ่ม ─────────

export const groups = pgTable("groups", {
  id: id(),
  courseId: uuid()
    .notNull()
    .references(() => courses.id),
  name: varchar().notNull(),
  // null = ไม่จำกัด
  maxMembers: smallint(),
  // ข้อตกลงกลุ่ม แก้แล้วสมาชิกต้องยอมรับใหม่
  contractText: text(),
  createdAt: createdAt(),
});

export const groupMembers = pgTable(
  "group_members",
  {
    id: id(),
    groupId: uuid()
      .notNull()
      .references(() => groups.id),
    // ซ้ำกับที่รู้จาก group: เก็บไว้ให้ unique index บังคับ 1 กลุ่มต่อวิชาได้
    courseId: uuid()
      .notNull()
      .references(() => courses.id),
    userId: uuid()
      .notNull()
      .references(() => users.id),
    joinedAt: timestamptz().notNull().defaultNow(),
    // ออกกลุ่ม = ใส่เวลา ไม่ลบแถว
    leftAt: timestamptz(),
    contractAcceptedAt: timestamptz(),
  },
  (t) => [
    uniqueIndex("group_members_course_id_user_id_active_idx")
      .on(t.courseId, t.userId)
      .where(sql`${t.leftAt} is null`),
  ],
);

// ───────── รอบและคำตอบ ─────────

// ไม่มีคอลัมน์ status: คำนวณจากเวลา (upcoming / open / closed / released)
export const rounds = pgTable(
  "rounds",
  {
    id: id(),
    courseId: uuid()
      .notNull()
      .references(() => courses.id),
    sequenceNo: smallint().notNull(),
    opensAt: timestamptz().notNull(),
    closesAt: timestamptz().notNull(),
    scaleMin: smallint().notNull().default(1),
    scaleMax: smallint().notNull().default(5),
    // null = ยังไม่เผยแพร่
    scoresReleasedAt: timestamptz(),
    feedbackReleasedAt: timestamptz(),
    createdAt: createdAt(),
    // สัดส่วนคะแนน รวมกันต้องได้ 1 (เช่น ตนเอง 10% + เพื่อน 90%)
    selfWeight: numeric({ precision: 5, scale: 2 }).notNull().default("0.10"),
    peerWeight: numeric({ precision: 5, scale: 2 }).notNull().default("0.90"),
    instructorWeight: numeric({ precision: 5, scale: 2 }).notNull().default("0.00"),
  },
  (t) => [
    unique("rounds_course_id_sequence_no_unique").on(t.courseId, t.sequenceNo),
    check("rounds_time_check", sql`${t.opensAt} < ${t.closesAt}`),
    check("rounds_scale_check", sql`${t.scaleMin} < ${t.scaleMax}`),
    check(
      "rounds_weight_check",
      sql`${t.selfWeight} + ${t.peerWeight} + ${t.instructorWeight} = 1`,
    ),
  ],
);

export const questions = pgTable("questions", {
  id: id(),
  // null = คำถามแม่แบบของระบบ, มีค่า = คำถามเฉพาะวิชา
  courseId: uuid().references(() => courses.id),
  orderNo: smallint().notNull(),
  type: questionTypeEnum().notNull(),
  prompt: text().notNull(),
  // คำอธิบายเกณฑ์เพิ่มเติม
  description: text(),
  isActive: boolean().notNull().default(true),
});

// 1 แถว = นักศึกษา 1 คนส่ง 1 รอบ
export const submissions = pgTable(
  "submissions",
  {
    id: id(),
    roundId: uuid()
      .notNull()
      .references(() => rounds.id),
    // จำกลุ่มตอนเริ่มทำ
    groupId: uuid()
      .notNull()
      .references(() => groups.id),
    evaluatorId: uuid()
      .notNull()
      .references(() => users.id),
    status: submissionStatusEnum().notNull().default("draft"),
    submittedAt: timestamptz(),
    createdAt: createdAt(),
  },
  (t) => [unique("submissions_round_id_evaluator_id_unique").on(t.roundId, t.evaluatorId)],
);

// 1 แถว = คำตอบ 1 ข้อ
// evaluateeId = null คือคำตอบระดับทีม, evaluatee = evaluator ของ submission คือประเมินตนเอง
export const ratings = pgTable(
  "ratings",
  {
    id: id(),
    submissionId: uuid()
      .notNull()
      .references(() => submissions.id),
    questionId: uuid()
      .notNull()
      .references(() => questions.id),
    evaluateeId: uuid().references(() => users.id),
    score: smallint(), // คำถาม rating
    comment: text(), // คำถาม text
  },
  (t) => [
    // ตอบข้อเดียวกันให้คนเดียวกันซ้ำไม่ได้ (รวมคำตอบระดับทีมที่ evaluatee เป็น null)
    unique("ratings_submission_question_evaluatee_unique")
      .on(t.submissionId, t.questionId, t.evaluateeId)
      .nullsNotDistinct(),
  ],
);

export const rubricLevels = pgTable(
  "rubric_levels",
  {
    id: id(),
    questionId: uuid()
      .notNull()
      .references(() => questions.id),
    scoreValue: smallint().notNull(), // เช่น 1-5
    title: varchar().notNull(), // เช่น ปรับปรุง, พอใช้, ดี, ดีมาก
    // เกณฑ์ชี้วัดพฤติกรรมสำหรับคะแนนนี้
    description: text(),
  },
  (t) => [unique("rubric_levels_question_id_score_value_unique").on(t.questionId, t.scoreValue)],
);

// ───────── AI และความยินยอม ─────────

// ตั้งใจไม่มีคอลัมน์เก็บข้อความที่ถูกเตือน
export const flags = pgTable("flags", {
  id: id(),
  submissionId: uuid()
    .notNull()
    .references(() => submissions.id),
  questionId: uuid()
    .notNull()
    .references(() => questions.id),
  evaluateeId: uuid().references(() => users.id),
  source: flagSourceEnum().notNull().default("ai"),
  category: flagCategoryEnum().notNull(),
  severity: flagSeverityEnum().notNull(),
  // null เมื่อ source = score_rule
  aiSuggestion: text(),
  studentAction: studentActionEnum().notNull().default("pending"),
  // ชื่อ/เวอร์ชันโมเดล AI, null เมื่อ source = score_rule
  modelVersion: varchar(),
  createdAt: createdAt(),
});

export const aiFeedbackSummaries = pgTable(
  "ai_feedback_summaries",
  {
    id: id(),
    roundId: uuid()
      .notNull()
      .references(() => rounds.id),
    // นักศึกษาผู้รับฟีดแบ็ก
    evaluateeId: uuid()
      .notNull()
      .references(() => users.id),
    originalToneScore: varchar(), // positive, neutral, negative
    aiDraftText: text(), // ร่างสรุปจาก AI
    softenedFeedback: text(), // คอมเมนต์ที่ AI ปรับคำให้สุภาพ
    // ฉบับสุดท้ายที่อาจารย์แก้ไข, null = ยังไม่ตรวจทาน
    finalText: text(),
    reviewedBy: uuid().references(() => users.id),
    reviewedAt: timestamptz(),
    isReleased: boolean().notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    unique("ai_feedback_summaries_round_id_evaluatee_id_unique").on(t.roundId, t.evaluateeId),
  ],
);

export const consents = pgTable(
  "consents",
  {
    id: id(),
    userId: uuid()
      .notNull()
      .references(() => users.id),
    policyVersion: varchar().notNull(),
    acceptedAt: timestamptz().notNull().defaultNow(),
    // ถอนความยินยอม = ใส่เวลา ไม่ลบแถว
    withdrawnAt: timestamptz(),
  },
  (t) => [
    uniqueIndex("consents_user_id_policy_version_active_idx")
      .on(t.userId, t.policyVersion)
      .where(sql`${t.withdrawnAt} is null`),
  ],
);

// ───────── LMS (Mango) ─────────

export const externalSyncLogs = pgTable("external_sync_logs", {
  id: id(),
  courseId: uuid()
    .notNull()
    .references(() => courses.id),
  provider: varchar().notNull(), // mango / cmu_portal
  action: varchar().notNull(), // import_roster / export_scores
  status: varchar().notNull(), // success / failed
  syncedCount: integer().notNull().default(0),
  errorMessage: text(),
  syncedAt: timestamptz().notNull().defaultNow(),
});

// ───────── Session (B-06) ─────────

// 1 แถว = login 1 ครั้ง (1 เครื่อง / 1 browser)
// cookie เก็บ token ตัวจริง ส่วน DB เก็บแค่ SHA-256 ของ token: DB รั่วก็เอาไปปลอมเป็นผู้ใช้ไม่ได้
export const sessions = pgTable("sessions", {
  id: id(),
  userId: uuid()
    .notNull()
    .references(() => users.id),
  tokenHash: varchar({ length: 64 }).notNull().unique("sessions_token_hash_unique"),
  expiresAt: timestamptz().notNull(),
  createdAt: createdAt(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Course = typeof courses.$inferSelect;
export type NewCourse = typeof courses.$inferInsert;

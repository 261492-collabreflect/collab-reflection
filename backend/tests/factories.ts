import {
  aiFeedbackSummaries,
  and,
  consents,
  courses,
  enrollments,
  eq,
  externalSyncLogs,
  flags,
  groupMembers,
  groups,
  inArray,
  questions,
  ratings,
  rubricLevels,
  rounds,
  sessions,
  submissions,
  users,
  type Db,
  type NewUser,
} from "@collab/db";
import type { EnrollmentRole } from "@collab/shared";
import express from "express";
import request from "supertest";
import { startSession, type AuthOptions } from "../src/routes/auth.ts";

let sequence = 0;

export async function createTestUser(db: Db, overrides: Partial<NewUser> = {}) {
  sequence++;
  const [user] = await db
    .insert(users)
    .values({
      cmuAccount: `test-${crypto.randomUUID()}@cmu.ac.th`,
      studentId: `test-${sequence}-${Date.now()}`,
      accountType: "StdAcc",
      ...overrides,
    })
    .returning();
  return user!;
}

export async function createTestCourse(db: Db, instructorId: string) {
  sequence++;
  return db.transaction(async (tx) => {
    const [course] = await tx
      .insert(courses)
      .values({
        courseCode: `TEST${sequence}`,
        title: `Test Course ${sequence}`,
        section: String(sequence),
        semester: 1,
        academicYear: 2600,
        createdBy: instructorId,
      })
      .returning();
    await tx
      .insert(enrollments)
      .values({ courseId: course!.id, userId: instructorId, role: "instructor" });
    return course!;
  });
}

export async function enrollTestUser(
  db: Db,
  courseId: string,
  userId: string,
  role: EnrollmentRole,
) {
  const [enrollment] = await db.insert(enrollments).values({ courseId, userId, role }).returning();
  return enrollment!;
}

export async function loginAsRole(
  db: Db,
  auth: AuthOptions,
  courseId: string,
  role: EnrollmentRole,
) {
  const [row] = await db
    .select({ id: users.id })
    .from(enrollments)
    .innerJoin(users, eq(users.id, enrollments.userId))
    .where(and(eq(enrollments.courseId, courseId), eq(enrollments.role, role)));
  if (!row) throw new Error(`ไม่มีผู้ใช้บทบาท ${role} ในวิชาทดสอบ`);
  const loginApp = express();
  loginApp.post("/login", async (_req, res) => {
    await startSession(res, auth, row.id);
    res.end();
  });
  const response = await request(loginApp).post("/login");
  const cookies = response.headers["set-cookie"];
  const cookie = (cookies as unknown as string[] | undefined)?.find((value) =>
    value.startsWith("cr_session="),
  );
  if (!cookie) throw new Error("สร้าง session สำหรับผู้ใช้ทดสอบไม่สำเร็จ");
  return { userId: row.id, cookie };
}

export async function cleanCourseTestData(db: Db, courseId: string, userIds: string[]) {
  const roundRows = await db
    .select({ id: rounds.id })
    .from(rounds)
    .where(eq(rounds.courseId, courseId));
  const questionRows = await db
    .select({ id: questions.id })
    .from(questions)
    .where(eq(questions.courseId, courseId));
  const submissionRows = roundRows.length
    ? await db
        .select({ id: submissions.id })
        .from(submissions)
        .where(
          inArray(
            submissions.roundId,
            roundRows.map((round) => round.id),
          ),
        )
    : [];
  if (submissionRows.length) {
    const submissionIds = submissionRows.map((row) => row.id);
    await db.delete(flags).where(inArray(flags.submissionId, submissionIds));
    await db.delete(ratings).where(inArray(ratings.submissionId, submissionIds));
    await db.delete(submissions).where(inArray(submissions.id, submissionIds));
  }
  if (roundRows.length) {
    await db.delete(aiFeedbackSummaries).where(
      inArray(
        aiFeedbackSummaries.roundId,
        roundRows.map((round) => round.id),
      ),
    );
  }
  if (questionRows.length) {
    await db.delete(rubricLevels).where(
      inArray(
        rubricLevels.questionId,
        questionRows.map((question) => question.id),
      ),
    );
  }
  await db.delete(questions).where(eq(questions.courseId, courseId));
  await db.delete(rounds).where(eq(rounds.courseId, courseId));
  await db.delete(groupMembers).where(eq(groupMembers.courseId, courseId));
  await db.delete(groups).where(eq(groups.courseId, courseId));
  await db.delete(externalSyncLogs).where(eq(externalSyncLogs.courseId, courseId));
  for (const userId of userIds) await db.delete(sessions).where(eq(sessions.userId, userId));
  for (const userId of userIds) await db.delete(consents).where(eq(consents.userId, userId));
  await db.delete(enrollments).where(eq(enrollments.courseId, courseId));
  await db.delete(courses).where(eq(courses.id, courseId));
  for (const userId of userIds) await db.delete(users).where(eq(users.id, userId));
}

import {
  createDb,
  eq,
  groupMembers,
  groups,
  questions,
  rubricLevels,
  rounds,
  users,
  type Db,
} from "@collab/db";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.ts";
import { createDbAuthStore } from "../src/services/auth-store.ts";
import {
  cleanCourseTestData,
  createTestCourse,
  createTestUser,
  enrollTestUser,
  loginAsRole,
} from "./factories.ts";

const databaseUrl = process.env.TEST_DATABASE_URL;
const suite = describe.skipIf(!databaseUrl);

suite("course role integration", () => {
  let db: Db;
  let closeDb: (() => Promise<void>) | undefined;
  const authOptions = () => ({
    store: createDbAuthStore(db),
    sessionTtlMs: 60_000,
    secureCookie: false,
  });

  beforeAll(() => {
    const connection = createDb(databaseUrl!, { max: 4 });
    db = connection.db;
    closeDb = connection.close;
  });

  afterAll(async () => {
    if (closeDb) await closeDb();
  });

  it("lists a student's own courses and rejects course edits by students", async () => {
    const teacher = await createTestUser(db, { accountType: "MISEmpAcc" });
    const student = await createTestUser(db);
    const course = await createTestCourse(db, teacher.id);
    await enrollTestUser(db, course.id, student.id, "student");
    const auth = authOptions();
    const app = createApp({ db, corsOrigins: [], auth });
    const studentLogin = await loginAsRole(db, auth, course.id, "student");

    try {
      const listing = await request(app).get("/api/courses").set("Cookie", studentLogin.cookie);
      expect(listing.status).toBe(200);
      expect(listing.body.data).toHaveLength(1);
      expect(listing.body.data[0]).toMatchObject({ id: course.id, myRole: "student" });

      const update = await request(app)
        .put(`/api/courses/${course.id}`)
        .set("Cookie", studentLogin.cookie)
        .send({
          courseCode: "EDIT",
          title: "Not allowed",
          semester: 1,
          academicYear: 2600,
        });
      expect(update.status).toBe(403);
    } finally {
      await cleanCourseTestData(db, course.id, [teacher.id, student.id]);
    }
  });

  it("previews and confirms CSV roster rows with per-row errors", async () => {
    const teacher = await createTestUser(db, { accountType: "MISEmpAcc" });
    const course = await createTestCourse(db, teacher.id);
    const auth = authOptions();
    const app = createApp({ db, corsOrigins: [], auth });
    const teacherLogin = await loginAsRole(db, auth, course.id, "instructor");
    const studentId = `csv-${crypto.randomUUID()}`;
    const csv =
      `studentId,cmuAccount,firstnameTh,lastnameTh\n` +
      `${studentId},csv-student@cmu.ac.th,สมชาย,ใจดี\n` +
      `bad-row,not-an-email,หญิง,ใจดี`;

    try {
      const preview = await request(app)
        .post(`/api/courses/${course.id}/enrollments/import/preview`)
        .set("Cookie", teacherLogin.cookie)
        .send({ csv });
      expect(preview.status).toBe(200);
      expect(preview.body.data.rows[0].student.studentId).toBe(studentId);
      expect(preview.body.data.rows[1].error).toContain("cmuAccount");

      const confirmed = await request(app)
        .post(`/api/courses/${course.id}/enrollments/import/confirm`)
        .set("Cookie", teacherLogin.cookie)
        .send({ csv });
      expect(confirmed.status).toBe(200);
      expect(confirmed.body.data).toMatchObject({
        importedCount: 1,
        errors: [{ rowNumber: 3 }],
      });

      const [imported] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.studentId, studentId));
      expect(imported).toBeDefined();
      await cleanCourseTestData(db, course.id, [teacher.id, imported!.id]);
    } catch (error) {
      const [imported] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.studentId, studentId));
      await cleanCourseTestData(db, course.id, [teacher.id, ...(imported ? [imported.id] : [])]);
      throw error;
    }
  });

  it("enforces group capacity, moves members and preserves leftAt history", async () => {
    const teacher = await createTestUser(db, { accountType: "MISEmpAcc" });
    const firstStudent = await createTestUser(db);
    const secondStudent = await createTestUser(db);
    const course = await createTestCourse(db, teacher.id);
    await enrollTestUser(db, course.id, firstStudent.id, "student");
    await enrollTestUser(db, course.id, secondStudent.id, "student");
    const auth = authOptions();
    const app = createApp({ db, corsOrigins: [], auth });
    const teacherLogin = await loginAsRole(db, auth, course.id, "instructor");
    const firstStudentLogin = await loginAsRole(db, auth, course.id, "student");
    const movingStudentId = firstStudentLogin.userId;
    const otherStudentId = movingStudentId === firstStudent.id ? secondStudent.id : firstStudent.id;

    try {
      const firstGroup = await request(app)
        .post(`/api/courses/${course.id}/groups`)
        .set("Cookie", teacherLogin.cookie)
        .send({ name: "กลุ่มแรก", maxMembers: 1 });
      const secondGroup = await request(app)
        .post(`/api/courses/${course.id}/groups`)
        .set("Cookie", teacherLogin.cookie)
        .send({ name: "กลุ่มใหม่", maxMembers: 1, contractText: "ฉบับแรก" });
      expect(firstGroup.status).toBe(201);
      expect(secondGroup.status).toBe(201);
      const firstGroupId = firstGroup.body.data.id as string;
      const secondGroupId = secondGroup.body.data.id as string;

      const added = await request(app)
        .post(`/api/courses/${course.id}/groups/${firstGroupId}/members`)
        .set("Cookie", teacherLogin.cookie)
        .send({ userId: movingStudentId });
      expect(added.status).toBe(200);
      const full = await request(app)
        .post(`/api/courses/${course.id}/groups/${firstGroupId}/members`)
        .set("Cookie", teacherLogin.cookie)
        .send({ userId: otherStudentId });
      expect(full.status).toBe(409);

      const moved = await request(app)
        .post(`/api/courses/${course.id}/groups/${secondGroupId}/members`)
        .set("Cookie", teacherLogin.cookie)
        .send({ userId: movingStudentId });
      expect(moved.status).toBe(200);
      const membershipHistory = await db
        .select()
        .from(groupMembers)
        .where(eq(groupMembers.userId, movingStudentId));
      expect(membershipHistory).toHaveLength(2);
      expect(membershipHistory.filter((membership) => membership.leftAt)).toHaveLength(1);

      await db
        .update(groupMembers)
        .set({ contractAcceptedAt: new Date() })
        .where(eq(groupMembers.groupId, secondGroupId));
      const updatedGroup = await request(app)
        .put(`/api/courses/${course.id}/groups/${secondGroupId}`)
        .set("Cookie", teacherLogin.cookie)
        .send({ name: "กลุ่มใหม่", maxMembers: 1, contractText: "ฉบับใหม่" });
      expect(updatedGroup.status).toBe(200);
      const [membership] = await db
        .select()
        .from(groupMembers)
        .where(eq(groupMembers.groupId, secondGroupId));
      expect(membership?.contractAcceptedAt).toBeNull();

      const left = await request(app)
        .delete(`/api/courses/${course.id}/groups/${secondGroupId}/members/${movingStudentId}`)
        .set("Cookie", firstStudentLogin.cookie);
      expect(left.status).toBe(200);
      const [leftMembership] = await db
        .select()
        .from(groupMembers)
        .where(eq(groupMembers.groupId, secondGroupId));
      expect(leftMembership?.leftAt).toBeInstanceOf(Date);
    } finally {
      await cleanCourseTestData(db, course.id, [teacher.id, firstStudent.id, secondStudent.id]);
    }
  });

  it("loads a draft form and saves validated answers transactionally", async () => {
    const teacher = await createTestUser(db, { accountType: "MISEmpAcc" });
    const student = await createTestUser(db);
    const peer = await createTestUser(db);
    const course = await createTestCourse(db, teacher.id);
    await enrollTestUser(db, course.id, student.id, "student");
    await enrollTestUser(db, course.id, peer.id, "student");
    const [group] = await db
      .insert(groups)
      .values({ courseId: course.id, name: "Draft group" })
      .returning();
    await db.insert(groupMembers).values([
      { courseId: course.id, groupId: group!.id, userId: student.id },
      { courseId: course.id, groupId: group!.id, userId: peer.id },
    ]);
    const now = new Date();
    const [round] = await db
      .insert(rounds)
      .values({
        courseId: course.id,
        sequenceNo: 1,
        opensAt: new Date(now.getTime() - 60_000),
        closesAt: new Date(now.getTime() + 60_000),
      })
      .returning();
    const [ratingQuestion] = await db
      .insert(questions)
      .values({ courseId: course.id, orderNo: 1, type: "rating", prompt: "การทำงานร่วมกัน" })
      .returning();
    const [textQuestion] = await db
      .insert(questions)
      .values({ courseId: course.id, orderNo: 2, type: "text", prompt: "ข้อเสนอแนะ" })
      .returning();
    await db.insert(rubricLevels).values({
      questionId: ratingQuestion!.id,
      scoreValue: 5,
      title: "ดีมาก",
    });
    const auth = authOptions();
    const app = createApp({ db, corsOrigins: [], auth });
    const studentLogin = await loginAsRole(db, auth, course.id, "student");
    const evaluateeId = studentLogin.userId === student.id ? peer.id : student.id;
    const path = `/api/courses/${course.id}/rounds/${round!.id}/submission`;

    try {
      const form = await request(app).get(path).set("Cookie", studentLogin.cookie);
      expect(form.status).toBe(200);
      expect(form.body.data.questions).toHaveLength(2);
      expect(form.body.data.questions[0].rubric).toHaveLength(1);
      expect(form.body.data.groupMembers).toHaveLength(2);

      const saved = await request(app)
        .put(path)
        .set("Cookie", studentLogin.cookie)
        .send({
          answers: [
            { questionId: ratingQuestion!.id, evaluateeId, score: 5 },
            { questionId: textQuestion!.id, evaluateeId: null, comment: "ขอบคุณสำหรับการร่วมมือ" },
          ],
        });
      expect(saved.status).toBe(200);
      expect(saved.body.data.answerCount).toBe(2);

      const reread = await request(app).get(path).set("Cookie", studentLogin.cookie);
      expect(reread.body.data.answers).toHaveLength(2);
      expect(reread.body.data.answers).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ score: 5 }),
          expect.objectContaining({ comment: "ขอบคุณสำหรับการร่วมมือ" }),
        ]),
      );
    } finally {
      await cleanCourseTestData(db, course.id, [teacher.id, student.id, peer.id]);
    }
  });
});

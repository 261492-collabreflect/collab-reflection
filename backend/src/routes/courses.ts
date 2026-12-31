import {
  and,
  asc,
  courses,
  desc,
  eq,
  enrollments,
  groupMembers,
  isNull,
  or,
  sql,
  users,
  type Db,
} from "@collab/db";
import type {
  CourseRosterEntryDto,
  CourseSummaryDto,
  EnrollmentDto,
  StudentCsvImportResultDto,
} from "@collab/shared";
import { Router } from "express";
import { z } from "zod";
import { parseStudentCsv } from "../lib/csv.ts";
import { HttpError, ok } from "../lib/http.ts";
import { requireAuth, requireCourseRole } from "../middlewares/auth.ts";
import { validateBody } from "../middlewares/validate.ts";

const courseInput = z.object({
  courseCode: z.string().trim().min(1).max(32),
  title: z.string().trim().min(1).max(255),
  section: z.string().trim().max(64).nullable().optional(),
  semester: z.number().int().min(1).max(3),
  academicYear: z.number().int().min(2400).max(3000),
});

const csvInput = z.object({ csv: z.string().min(1).max(1_000_000) });
const userIdParams = z.object({ courseId: z.uuid(), userId: z.uuid() });

function courseDto(
  course: typeof courses.$inferSelect,
  myRole: "instructor" | "student",
  studentCount: number,
): CourseSummaryDto {
  return {
    id: course.id,
    courseCode: course.courseCode,
    title: course.title,
    section: course.section,
    semester: course.semester,
    academicYear: course.academicYear,
    myRole,
    studentCount,
    createdAt: course.createdAt.toISOString(),
  };
}

export function coursesRouter(db: Db) {
  const router = Router();

  router.get("/", requireAuth, async (req, res) => {
    const enrolled = await db
      .select({
        course: courses,
        role: enrollments.role,
        studentCount: sql<number>`(
          select count(*) from enrollments as student_enrollments
          where student_enrollments.course_id = ${courses.id}
            and student_enrollments.role = 'student'
        )`,
      })
      .from(enrollments)
      .innerJoin(courses, eq(courses.id, enrollments.courseId))
      .where(eq(enrollments.userId, req.user!.id))
      .orderBy(desc(courses.academicYear), desc(courses.semester), asc(courses.courseCode));

    ok(
      res,
      enrolled.map((row) => courseDto(row.course, row.role, Number(row.studentCount))),
    );
  });

  router.post("/", requireAuth, validateBody(courseInput), async (req, res) => {
    if (!req.user!.isAdmin && req.user!.accountType !== "MISEmpAcc") {
      throw new HttpError(403, "เฉพาะอาจารย์หรือบุคลากรที่สร้างวิชาได้");
    }

    const input = req.body as z.infer<typeof courseInput>;
    const course = await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(courses)
        .values({ ...input, createdBy: req.user!.id })
        .returning();
      await tx.insert(enrollments).values({
        courseId: created!.id,
        userId: req.user!.id,
        role: "instructor",
      });
      return created!;
    });
    ok(res, courseDto(course, "instructor", 0), "สร้างวิชาแล้ว", 201);
  });

  router.get("/:courseId", requireCourseRole(db, "instructor", "student"), async (req, res) => {
    const [row] = await db
      .select({
        course: courses,
        studentCount: sql<number>`(
            select count(*) from enrollments as student_enrollments
            where student_enrollments.course_id = ${courses.id}
              and student_enrollments.role = 'student'
          )`,
      })
      .from(courses)
      .where(eq(courses.id, req.params.courseId as string));
    if (!row) throw new HttpError(404, "ไม่พบวิชา");
    ok(res, courseDto(row.course, req.courseRole!, Number(row.studentCount)));
  });

  router.put(
    "/:courseId",
    requireCourseRole(db, "instructor"),
    validateBody(courseInput),
    async (req, res) => {
      const input = req.body as z.infer<typeof courseInput>;
      const [updated] = await db
        .update(courses)
        .set(input)
        .where(eq(courses.id, req.params.courseId as string))
        .returning();
      if (!updated) throw new HttpError(404, "ไม่พบวิชา");
      const [students] = await db
        .select({ value: sql<number>`count(*)` })
        .from(enrollments)
        .where(and(eq(enrollments.courseId, updated.id), eq(enrollments.role, "student")));
      ok(res, courseDto(updated, "instructor", Number(students!.value)));
    },
  );

  router.delete("/:courseId", requireCourseRole(db, "instructor"), async (req, res) => {
    const courseId = z.uuid().parse(req.params.courseId);
    await db.transaction(async (tx) => {
      const members = await tx
        .select({ userId: enrollments.userId })
        .from(enrollments)
        .where(eq(enrollments.courseId, courseId));
      if (members.some((member) => member.userId !== req.user!.id)) {
        throw new HttpError(409, "ลบวิชาไม่ได้ เนื่องจากยังมีสมาชิกลงทะเบียนอยู่");
      }
      const [references] = await tx
        .select({
          groups: sql<number>`(select count(*) from groups where course_id = ${courseId})`,
          rounds: sql<number>`(select count(*) from rounds where course_id = ${courseId})`,
          questions: sql<number>`(select count(*) from questions where course_id = ${courseId})`,
          externalLogs: sql<number>`(select count(*) from external_sync_logs where course_id = ${courseId})`,
        })
        .from(courses)
        .where(eq(courses.id, courseId));
      if (!references) throw new HttpError(404, "ไม่พบวิชา");
      if (
        Number(references!.groups) ||
        Number(references!.rounds) ||
        Number(references!.questions) ||
        Number(references!.externalLogs)
      ) {
        throw new HttpError(409, "ลบวิชาไม่ได้ เนื่องจากมีข้อมูลที่เกี่ยวข้อง");
      }
      await tx.delete(enrollments).where(eq(enrollments.courseId, courseId));
      const deleted = await tx
        .delete(courses)
        .where(eq(courses.id, courseId))
        .returning({ id: courses.id });
      if (!deleted.length) throw new HttpError(404, "ไม่พบวิชา");
    });
    ok(res, null, "ลบวิชาแล้ว");
  });

  router.get("/:courseId/enrollments", requireCourseRole(db, "instructor"), async (req, res) => {
    const rows = await db
      .select({
        id: enrollments.id,
        userId: users.id,
        role: enrollments.role,
        studentId: users.studentId,
        cmuAccount: users.cmuAccount,
        firstnameTh: users.firstnameTh,
        lastnameTh: users.lastnameTh,
      })
      .from(enrollments)
      .innerJoin(users, eq(users.id, enrollments.userId))
      .where(eq(enrollments.courseId, req.params.courseId as string))
      .orderBy(asc(enrollments.role), asc(users.studentId));
    const roster: CourseRosterEntryDto[] = rows.map((row) => ({
      id: row.id,
      userId: row.userId,
      role: row.role,
      studentId: row.studentId,
      cmuAccount: row.cmuAccount,
      firstnameTh: row.firstnameTh,
      lastnameTh: row.lastnameTh,
    }));
    ok(res, roster);
  });

  router.post(
    "/:courseId/enrollments",
    requireCourseRole(db, "instructor"),
    validateBody(z.object({ userId: z.uuid(), role: z.enum(["instructor", "student"]) })),
    async (req, res) => {
      const courseId = req.params.courseId as string;
      const { userId, role } = req.body as { userId: string; role: "instructor" | "student" };
      const [user] = await db.select({ id: users.id }).from(users).where(eq(users.id, userId));
      if (!user) throw new HttpError(404, "ไม่พบผู้ใช้");
      const [created] = await db.insert(enrollments).values({ courseId, userId, role }).returning();
      const enrollment: EnrollmentDto = {
        id: created!.id,
        courseId: created!.courseId,
        userId: created!.userId,
        role: created!.role,
        createdAt: created!.createdAt.toISOString(),
      };
      ok(res, enrollment, "เพิ่มสมาชิกในวิชาแล้ว", 201);
    },
  );

  router.delete(
    "/:courseId/enrollments/:userId",
    requireCourseRole(db, "instructor"),
    async (req, res) => {
      const { courseId, userId } = userIdParams.parse(req.params);
      const deleted = await db.transaction(async (tx) => {
        const [existing] = await tx
          .select({ id: enrollments.id })
          .from(enrollments)
          .where(and(eq(enrollments.courseId, courseId), eq(enrollments.userId, userId)));
        if (!existing) return [];
        await tx
          .update(groupMembers)
          .set({ leftAt: sql`now()` })
          .where(
            and(
              eq(groupMembers.courseId, courseId),
              eq(groupMembers.userId, userId),
              isNull(groupMembers.leftAt),
            ),
          );
        return tx
          .delete(enrollments)
          .where(and(eq(enrollments.courseId, courseId), eq(enrollments.userId, userId)))
          .returning({ id: enrollments.id });
      });
      if (!deleted.length) throw new HttpError(404, "ไม่พบสมาชิกในวิชา");
      ok(res, null, "นำสมาชิกออกจากวิชาแล้ว");
    },
  );

  router.post(
    "/:courseId/enrollments/import/preview",
    requireCourseRole(db, "instructor"),
    validateBody(csvInput),
    async (req, res) => {
      try {
        ok(res, parseStudentCsv((req.body as z.infer<typeof csvInput>).csv));
      } catch (error) {
        throw new HttpError(400, error instanceof Error ? error.message : "ไฟล์ CSV ไม่ถูกต้อง");
      }
    },
  );

  router.post(
    "/:courseId/enrollments/import/confirm",
    requireCourseRole(db, "instructor"),
    validateBody(csvInput),
    async (req, res) => {
      let rows: ReturnType<typeof parseStudentCsv>["rows"];
      try {
        rows = parseStudentCsv((req.body as z.infer<typeof csvInput>).csv).rows;
      } catch (error) {
        throw new HttpError(400, error instanceof Error ? error.message : "ไฟล์ CSV ไม่ถูกต้อง");
      }
      const report = rows.map((row) => ({ rowNumber: row.rowNumber, error: row.error }));
      let importedCount = 0;
      await db.transaction(async (tx) => {
        for (const [index, row] of rows.entries()) {
          if (!row.student) continue;
          await tx.execute(sql.raw("SAVEPOINT csv_import_row"));
          try {
            const student = row.student;
            const existing = await tx
              .select()
              .from(users)
              .where(
                or(
                  eq(users.studentId, student.studentId),
                  eq(users.cmuAccount, student.cmuAccount),
                ),
              );
            if (
              existing.length > 1 ||
              (existing[0]?.studentId && existing[0].studentId !== student.studentId) ||
              (existing[0]?.cmuAccount && existing[0].cmuAccount !== student.cmuAccount)
            ) {
              report[index]!.error = "รหัสนักศึกษาหรือบัญชีอีเมลซ้ำกับผู้ใช้อื่น";
              await tx.execute(sql.raw("ROLLBACK TO SAVEPOINT csv_import_row"));
              await tx.execute(sql.raw("RELEASE SAVEPOINT csv_import_row"));
              continue;
            }

            const [user] = existing.length
              ? await tx
                  .update(users)
                  .set({
                    firstnameTh: student.firstnameTh,
                    lastnameTh: student.lastnameTh,
                    firstnameEn: student.firstnameEn || null,
                    lastnameEn: student.lastnameEn || null,
                  })
                  .where(eq(users.id, existing[0]!.id))
                  .returning({ id: users.id })
              : await tx
                  .insert(users)
                  .values({
                    studentId: student.studentId,
                    cmuAccount: student.cmuAccount,
                    firstnameTh: student.firstnameTh,
                    lastnameTh: student.lastnameTh,
                    firstnameEn: student.firstnameEn || null,
                    lastnameEn: student.lastnameEn || null,
                    accountType: "StdAcc",
                  })
                  .returning({ id: users.id });
            await tx
              .insert(enrollments)
              .values({
                courseId: req.params.courseId as string,
                userId: user!.id,
                role: "student",
              })
              .onConflictDoNothing();
            await tx.execute(sql.raw("RELEASE SAVEPOINT csv_import_row"));
            importedCount++;
          } catch {
            await tx.execute(sql.raw("ROLLBACK TO SAVEPOINT csv_import_row"));
            await tx.execute(sql.raw("RELEASE SAVEPOINT csv_import_row"));
            report[index]!.error = "นำเข้ารายการนี้ไม่สำเร็จ";
          }
        }
      });
      const result: StudentCsvImportResultDto = {
        importedCount,
        errors: report.filter((row): row is { rowNumber: number; error: string } => !!row.error),
      };
      ok(res, result);
    },
  );

  return router;
}

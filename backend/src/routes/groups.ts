import {
  and,
  count,
  eq,
  enrollments,
  groupMembers,
  groups,
  inArray,
  isNull,
  submissions,
  sql,
  users,
  type Db,
} from "@collab/db";
import type { GroupDto, GroupMemberDto } from "@collab/shared";
import { Router } from "express";
import { z } from "zod";
import { HttpError, ok } from "../lib/http.ts";
import { requireCourseRole } from "../middlewares/auth.ts";
import { validateBody } from "../middlewares/validate.ts";

const groupInput = z.object({
  name: z.string().trim().min(1).max(255),
  maxMembers: z.number().int().min(1).max(32767).nullable().optional(),
  contractText: z.string().max(20_000).nullable().optional(),
});
const groupIdParams = z.object({ courseId: z.uuid(), groupId: z.uuid() });
const memberParams = z.object({ courseId: z.uuid(), groupId: z.uuid(), userId: z.uuid() });

function toGroupDto(group: typeof groups.$inferSelect): GroupDto {
  return { ...group, createdAt: group.createdAt.toISOString() };
}

export function groupsRouter(db: Db) {
  const router = Router();

  router.get(
    "/:courseId/groups",
    requireCourseRole(db, "instructor", "student"),
    async (req, res) => {
      const courseId = req.params.courseId as string;
      let rows: (typeof groups.$inferSelect)[];
      if (req.user!.isAdmin || req.courseRole === "instructor") {
        rows = await db.select().from(groups).where(eq(groups.courseId, courseId));
      } else {
        const groupIds = await db
          .selectDistinct({ id: groupMembers.groupId })
          .from(groupMembers)
          .where(
            and(
              eq(groupMembers.courseId, courseId),
              eq(groupMembers.userId, req.user!.id),
              isNull(groupMembers.leftAt),
            ),
          );
        rows = groupIds.length
          ? await db
              .select()
              .from(groups)
              .where(
                inArray(
                  groups.id,
                  groupIds.map((row) => row.id),
                ),
              )
          : [];
      }
      ok(res, rows.map(toGroupDto));
    },
  );

  router.post(
    "/:courseId/groups",
    requireCourseRole(db, "instructor"),
    validateBody(groupInput),
    async (req, res) => {
      const [created] = await db
        .insert(groups)
        .values({
          ...(req.body as z.infer<typeof groupInput>),
          courseId: req.params.courseId as string,
        })
        .returning();
      ok(res, toGroupDto(created!), "สร้างกลุ่มแล้ว", 201);
    },
  );

  router.put(
    "/:courseId/groups/:groupId",
    requireCourseRole(db, "instructor"),
    validateBody(groupInput),
    async (req, res) => {
      const { courseId, groupId } = groupIdParams.parse(req.params);
      const updated = await db.transaction(async (tx) => {
        const [current] = await tx
          .select()
          .from(groups)
          .where(and(eq(groups.id, groupId), eq(groups.courseId, courseId)))
          .for("update");
        if (!current) throw new HttpError(404, "ไม่พบกลุ่ม");
        const input = req.body as z.infer<typeof groupInput>;
        if (input.maxMembers !== null && input.maxMembers !== undefined) {
          const [active] = await tx
            .select({ value: count() })
            .from(groupMembers)
            .where(and(eq(groupMembers.groupId, groupId), isNull(groupMembers.leftAt)));
          if (active!.value > input.maxMembers) {
            throw new HttpError(409, "จำนวนสมาชิกปัจจุบันมากกว่าขนาดกลุ่มใหม่");
          }
        }
        if (
          Object.hasOwn(req.body as object, "contractText") &&
          input.contractText !== current.contractText
        ) {
          await tx
            .update(groupMembers)
            .set({ contractAcceptedAt: null })
            .where(and(eq(groupMembers.groupId, groupId), isNull(groupMembers.leftAt)));
        }
        const [row] = await tx.update(groups).set(input).where(eq(groups.id, groupId)).returning();
        return row!;
      });
      ok(res, toGroupDto(updated));
    },
  );

  router.delete(
    "/:courseId/groups/:groupId",
    requireCourseRole(db, "instructor"),
    async (req, res) => {
      const { courseId, groupId } = groupIdParams.parse(req.params);
      const [references] = await db
        .select({
          members: count(groupMembers.id),
          submissions: count(submissions.id),
        })
        .from(groups)
        .leftJoin(groupMembers, eq(groupMembers.groupId, groups.id))
        .leftJoin(submissions, eq(submissions.groupId, groups.id))
        .where(and(eq(groups.id, groupId), eq(groups.courseId, courseId)))
        .groupBy(groups.id);
      if (references && (references.members > 0 || references.submissions > 0)) {
        throw new HttpError(409, "ลบกลุ่มไม่ได้ เนื่องจากมีประวัติสมาชิกหรือแบบประเมิน");
      }
      const deleted = await db
        .delete(groups)
        .where(and(eq(groups.id, groupId), eq(groups.courseId, courseId)))
        .returning({ id: groups.id });
      if (!deleted.length) throw new HttpError(404, "ไม่พบกลุ่ม");
      ok(res, null, "ลบกลุ่มแล้ว");
    },
  );

  router.get(
    "/:courseId/groups/:groupId/members",
    requireCourseRole(db, "instructor", "student"),
    async (req, res) => {
      const { courseId, groupId } = groupIdParams.parse(req.params);
      const [group] = await db
        .select({ id: groups.id })
        .from(groups)
        .where(and(eq(groups.id, groupId), eq(groups.courseId, courseId)));
      if (!group) throw new HttpError(404, "ไม่พบกลุ่ม");
      if (!req.user!.isAdmin && req.courseRole === "student") {
        const [membership] = await db
          .select({ id: groupMembers.id })
          .from(groupMembers)
          .where(
            and(
              eq(groupMembers.groupId, groupId),
              eq(groupMembers.userId, req.user!.id),
              isNull(groupMembers.leftAt),
            ),
          );
        if (!membership) throw new HttpError(403, "ไม่มีสิทธิ์เข้าถึงกลุ่มนี้");
      }
      const members = await db
        .select({
          userId: users.id,
          studentId: users.studentId,
          firstnameTh: users.firstnameTh,
          lastnameTh: users.lastnameTh,
          joinedAt: groupMembers.joinedAt,
        })
        .from(groupMembers)
        .innerJoin(users, eq(users.id, groupMembers.userId))
        .where(and(eq(groupMembers.groupId, groupId), isNull(groupMembers.leftAt)));
      const memberDtos: GroupMemberDto[] = members.map((member) => ({
        ...member,
        joinedAt: member.joinedAt.toISOString(),
      }));
      ok(res, memberDtos);
    },
  );

  router.post(
    "/:courseId/groups/:groupId/members",
    requireCourseRole(db, "instructor"),
    validateBody(z.object({ userId: z.uuid() })),
    async (req, res) => {
      const { courseId, groupId } = groupIdParams.parse(req.params);
      const { userId } = req.body as { userId: string };
      await db.transaction(async (tx) => {
        const [target] = await tx
          .select()
          .from(groups)
          .where(and(eq(groups.id, groupId), eq(groups.courseId, courseId)))
          .for("update");
        if (!target) throw new HttpError(404, "ไม่พบกลุ่ม");
        const [student] = await tx
          .select({ id: enrollments.id })
          .from(enrollments)
          .where(
            and(
              eq(enrollments.courseId, courseId),
              eq(enrollments.userId, userId),
              eq(enrollments.role, "student"),
            ),
          );
        if (!student) throw new HttpError(400, "ผู้ใช้ไม่ได้เป็นนักศึกษาในวิชานี้");
        const [active] = await tx
          .select({ id: groupMembers.id, groupId: groupMembers.groupId })
          .from(groupMembers)
          .where(
            and(
              eq(groupMembers.courseId, courseId),
              eq(groupMembers.userId, userId),
              isNull(groupMembers.leftAt),
            ),
          );
        if (active?.groupId === groupId) throw new HttpError(409, "นักศึกษาอยู่ในกลุ่มนี้แล้ว");
        const [memberCount] = await tx
          .select({ value: count() })
          .from(groupMembers)
          .where(and(eq(groupMembers.groupId, groupId), isNull(groupMembers.leftAt)));
        if (
          target.maxMembers !== null &&
          target.maxMembers !== undefined &&
          memberCount!.value >= target.maxMembers
        ) {
          throw new HttpError(409, "กลุ่มมีสมาชิกครบจำนวนแล้ว");
        }
        if (active) {
          await tx
            .update(groupMembers)
            .set({ leftAt: sql`now()` })
            .where(eq(groupMembers.id, active.id));
        }
        await tx.insert(groupMembers).values({ courseId, groupId, userId });
      });
      ok(res, null, "ย้ายสมาชิกเข้ากลุ่มแล้ว");
    },
  );

  router.delete(
    "/:courseId/groups/:groupId/members/:userId",
    requireCourseRole(db, "instructor", "student"),
    async (req, res) => {
      const { courseId, groupId, userId } = memberParams.parse(req.params);
      if (!req.user!.isAdmin && req.courseRole === "student" && userId !== req.user!.id) {
        throw new HttpError(403, "ไม่มีสิทธิ์นำสมาชิกออกจากกลุ่ม");
      }
      const removed = await db
        .update(groupMembers)
        .set({ leftAt: sql`now()` })
        .where(
          and(
            eq(groupMembers.courseId, courseId),
            eq(groupMembers.groupId, groupId),
            eq(groupMembers.userId, userId),
            isNull(groupMembers.leftAt),
          ),
        )
        .returning({ id: groupMembers.id });
      if (!removed.length) throw new HttpError(404, "ไม่พบสมาชิกในกลุ่ม");
      ok(res, null, "นำสมาชิกออกจากกลุ่มแล้ว");
    },
  );

  return router;
}

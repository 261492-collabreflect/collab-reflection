import {
  and,
  asc,
  eq,
  groupMembers,
  isNull,
  or,
  questions,
  ratings,
  rounds,
  rubricLevels,
  submissions,
  users,
  type Db,
} from "@collab/db";
import type {
  SaveSubmissionDraftDto,
  SubmissionAnswerDto,
  SubmissionDraftDto,
  SubmissionQuestionDto,
} from "@collab/shared";
import { Router } from "express";
import { z } from "zod";
import { HttpError, ok } from "../lib/http.ts";
import { requireCourseRole } from "../middlewares/auth.ts";
import { validateBody } from "../middlewares/validate.ts";

const draftSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.uuid(),
      evaluateeId: z.uuid().nullable().optional(),
      score: z.number().int().nullable().optional(),
      comment: z.string().max(20_000).nullable().optional(),
    }),
  ),
});

export function submissionsRouter(db: Db) {
  const router = Router();

  async function draftContext(courseId: string, roundId: string, userId: string, create: boolean) {
    const [round] = await db
      .select()
      .from(rounds)
      .where(and(eq(rounds.id, roundId), eq(rounds.courseId, courseId)));
    if (!round) throw new HttpError(404, "ไม่พบรอบประเมิน");
    const now = new Date();
    if (now < round.opensAt || now >= round.closesAt) {
      throw new HttpError(403, "รอบประเมินยังไม่เปิดหรือปิดแล้ว");
    }

    let [submission] = await db
      .select()
      .from(submissions)
      .where(and(eq(submissions.roundId, roundId), eq(submissions.evaluatorId, userId)));
    if (submission?.status === "submitted")
      throw new HttpError(409, "ส่งแบบประเมินแล้ว ไม่สามารถแก้ไขได้");

    if (!submission && create) {
      const [membership] = await db
        .select({ groupId: groupMembers.groupId })
        .from(groupMembers)
        .where(
          and(
            eq(groupMembers.courseId, courseId),
            eq(groupMembers.userId, userId),
            isNull(groupMembers.leftAt),
          ),
        );
      if (!membership) throw new HttpError(409, "ยังไม่ได้เข้าร่วมกลุ่มในวิชานี้");
      await db
        .insert(submissions)
        .values({ roundId, groupId: membership.groupId, evaluatorId: userId, status: "draft" })
        .onConflictDoNothing();
      [submission] = await db
        .select()
        .from(submissions)
        .where(and(eq(submissions.roundId, roundId), eq(submissions.evaluatorId, userId)));
    }

    let memberRows: {
      userId: string;
      studentId: string | null;
      firstnameTh: string | null;
      lastnameTh: string | null;
    }[] = [];
    if (submission) {
      memberRows = await db
        .select({
          userId: users.id,
          studentId: users.studentId,
          firstnameTh: users.firstnameTh,
          lastnameTh: users.lastnameTh,
        })
        .from(groupMembers)
        .innerJoin(users, eq(users.id, groupMembers.userId))
        .where(and(eq(groupMembers.groupId, submission.groupId), isNull(groupMembers.leftAt)))
        .orderBy(asc(users.studentId));
    }
    return { round, submission, members: memberRows };
  }

  router.get(
    "/:courseId/rounds/:roundId/submission",
    requireCourseRole(db, "student"),
    async (req, res) => {
      const courseId = z.uuid().parse(req.params.courseId);
      const roundId = z.uuid().parse(req.params.roundId);
      const context = await draftContext(courseId, roundId, req.user!.id, true);
      const questionRows = await db
        .select()
        .from(questions)
        .where(
          and(
            or(eq(questions.courseId, courseId), isNull(questions.courseId)),
            eq(questions.isActive, true),
          ),
        )
        .orderBy(asc(questions.orderNo));
      const rubricRows = questionRows.length
        ? await db
            .select()
            .from(rubricLevels)
            .where(or(...questionRows.map((question) => eq(rubricLevels.questionId, question.id))))
            .orderBy(asc(rubricLevels.scoreValue))
        : [];
      const answerRows = context.submission
        ? await db.select().from(ratings).where(eq(ratings.submissionId, context.submission.id))
        : [];
      const questionsDto: SubmissionQuestionDto[] = questionRows.map((question) => ({
        id: question.id,
        courseId: question.courseId,
        orderNo: question.orderNo,
        type: question.type,
        prompt: question.prompt,
        description: question.description,
        isActive: question.isActive,
        rubric: rubricRows
          .filter((rubric) => rubric.questionId === question.id)
          .map((rubric) => ({
            id: rubric.id,
            questionId: rubric.questionId,
            scoreValue: rubric.scoreValue,
            title: rubric.title,
            description: rubric.description,
          })),
      }));
      const answersDto: SubmissionAnswerDto[] = answerRows.map((answer) => ({
        id: answer.id,
        submissionId: answer.submissionId,
        questionId: answer.questionId,
        evaluateeId: answer.evaluateeId,
        score: answer.score,
        comment: answer.comment,
      }));
      const form: SubmissionDraftDto = {
        roundId,
        submissionId: context.submission?.id ?? null,
        status: context.submission?.status ?? "draft",
        scale: { min: context.round.scaleMin, max: context.round.scaleMax },
        questions: questionsDto,
        groupMembers: context.members,
        answers: answersDto,
      };
      ok(res, form);
    },
  );

  router.put(
    "/:courseId/rounds/:roundId/submission",
    requireCourseRole(db, "student"),
    validateBody(draftSchema),
    async (req, res) => {
      const courseId = z.uuid().parse(req.params.courseId);
      const roundId = z.uuid().parse(req.params.roundId);
      const context = await draftContext(courseId, roundId, req.user!.id, true);
      const submission = context.submission!;
      const { answers } = req.body as z.infer<typeof draftSchema>;
      const questionRows = await db
        .select()
        .from(questions)
        .where(
          and(
            or(eq(questions.courseId, courseId), isNull(questions.courseId)),
            eq(questions.isActive, true),
          ),
        );
      const questionById = new Map(questionRows.map((question) => [question.id, question]));
      const memberIds = new Set(context.members.map((member) => member.userId));
      const seen = new Set<string>();

      for (const answer of answers) {
        const evaluateeId = answer.evaluateeId ?? null;
        const uniqueKey = `${answer.questionId}:${evaluateeId ?? "team"}`;
        if (seen.has(uniqueKey)) throw new HttpError(400, "มีคำตอบซ้ำสำหรับคำถามและสมาชิก");
        seen.add(uniqueKey);
        const question = questionById.get(answer.questionId);
        if (!question) throw new HttpError(400, "พบคำถามที่ไม่อยู่ในแบบประเมิน");
        if (evaluateeId !== null && !memberIds.has(evaluateeId)) {
          throw new HttpError(400, "เลือกผู้รับการประเมินที่ไม่อยู่ในกลุ่ม");
        }
        if (question.type === "rating") {
          if (
            answer.score !== undefined &&
            answer.score !== null &&
            (answer.score < context.round.scaleMin || answer.score > context.round.scaleMax)
          ) {
            throw new HttpError(400, "คะแนนอยู่นอกช่วงที่กำหนด");
          }
          if (answer.comment !== undefined && answer.comment !== null) {
            throw new HttpError(400, "คำถามแบบคะแนนไม่รับข้อความ");
          }
        } else {
          if (answer.score !== undefined && answer.score !== null) {
            throw new HttpError(400, "คำถามข้อความไม่รับคะแนน");
          }
        }
      }

      await db.transaction(async (tx) => {
        await tx.delete(ratings).where(eq(ratings.submissionId, submission.id));
        if (answers.length) {
          await tx.insert(ratings).values(
            answers.map((answer) => ({
              submissionId: submission.id,
              questionId: answer.questionId,
              evaluateeId: answer.evaluateeId ?? null,
              score: answer.score ?? null,
              comment: answer.comment ?? null,
            })),
          );
        }
      });
      const result: SaveSubmissionDraftDto = {
        submissionId: submission.id,
        status: "draft",
        answerCount: answers.length,
      };
      ok(res, result, "บันทึกร่างแล้ว");
    },
  );

  return router;
}

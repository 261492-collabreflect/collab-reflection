import type { QuestionType, SubmissionStatus } from "./enums.ts";
import type { GroupPeerDto } from "./group.ts";

export type RubricLevelDto = {
  id: string;
  questionId: string;
  scoreValue: number;
  title: string;
  description: string | null;
};

export type SubmissionQuestionDto = {
  id: string;
  courseId: string | null;
  orderNo: number;
  type: QuestionType;
  prompt: string;
  description: string | null;
  isActive: boolean;
  rubric: RubricLevelDto[];
};

export type SubmissionAnswerDto = {
  id: string;
  submissionId: string;
  questionId: string;
  evaluateeId: string | null;
  score: number | null;
  comment: string | null;
};

export type SubmissionDraftDto = {
  roundId: string;
  submissionId: string | null;
  status: SubmissionStatus;
  scale: { min: number; max: number };
  questions: SubmissionQuestionDto[];
  groupMembers: GroupPeerDto[];
  answers: SubmissionAnswerDto[];
};

export type SaveSubmissionDraftDto = {
  submissionId: string;
  status: "draft";
  answerCount: number;
};

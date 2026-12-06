import type { EnrollmentRole } from "./enums.ts";

/** วิชาในรายการ "วิชาของฉัน" (GET /api/courses) */
export type CourseSummaryDto = {
  id: string;
  courseCode: string;
  title: string;
  section: string | null;
  /** 1, 2, 3 = ฤดูร้อน */
  semester: number;
  /** พ.ศ. */
  academicYear: number;
  /** บทบาทของฉันในวิชานี้ */
  myRole: EnrollmentRole;
  studentCount: number;
  createdAt: string;
};

/** body ของ POST /api/courses */
export type CourseInput = {
  courseCode: string;
  title: string;
  section?: string | null;
  semester: number;
  academicYear: number;
};

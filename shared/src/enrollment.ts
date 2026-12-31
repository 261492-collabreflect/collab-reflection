import type { EnrollmentRole } from "./enums.ts";

/** Enrollment returned after adding a user to a course */
export type EnrollmentDto = {
  id: string;
  courseId: string;
  userId: string;
  role: EnrollmentRole;
  createdAt: string;
};

/** Roster row returned to instructors */
export type CourseRosterEntryDto = {
  id: string;
  userId: string;
  role: EnrollmentRole;
  studentId: string | null;
  cmuAccount: string;
  firstnameTh: string | null;
  lastnameTh: string | null;
};

export type ImportedStudentDto = {
  studentId: string;
  cmuAccount: string;
  firstnameTh: string;
  lastnameTh: string;
  firstnameEn: string;
  lastnameEn: string;
};

export type StudentCsvRowDto = {
  rowNumber: number;
  student?: ImportedStudentDto;
  error?: string;
};

export type StudentCsvPreviewDto = {
  columns: string[];
  rows: StudentCsvRowDto[];
};

export type StudentCsvImportResultDto = {
  importedCount: number;
  errors: { rowNumber: number; error: string }[];
};

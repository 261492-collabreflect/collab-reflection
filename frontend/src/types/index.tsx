export type Role = "student" | "teacher";

export type CourseInfo = {
  code: string;
  name: string;
  section: string;
  semester: string;
  year: string;
  faculty: string;
  department: string;
  instructor: string;
  description: string;
};

export type Screen =
  | "login"
  | "pdpa"
  | "courses"
  | "student-course"
  | "student-members"
  | "student-groups"
  | "student-tasks"
  | "student-homework"
  | "homework-detail"
  | "round-detail"
  | "review"
  | "student-results"
  | "results"
  | "my-review"
  | "teacher-dashboard"
  | "teacher-review-queue"
  | "course-settings"
  | "builder"
  | "question-builder"
  | "responses"
  | "members"
  | "groups"
  | "student-detail"
  | "profile";

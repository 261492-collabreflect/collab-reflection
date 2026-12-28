import { courses } from "./courses";
import { user } from "./user";

export type ReviewDraft = {
  step: number;
  ratings: Record<string, number>;
  texts: Record<string, string>;
};

export const orbitReviewMembers = ["ณัฐชา พรหมมา", "ชยพล วงศ์ดี", "มนัสวี อินทร์แก้ว", "ภัทรดนัย คำมี"];

export function makeStudentHomework() {
  const deadline = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    date.setHours(23, 59, 0, 0);
    return date;
  };
  return [
    { id: "orbit-3", course: courses[0], round: 3, title: "ประเมินการทำงานร่วมกันของทีม", due: deadline(6), minutes: 17, members: orbitReviewMembers },
    { id: "pixel-3", course: courses[1], round: 3, title: "ประเมินการทำงานกลุ่มในโครงงานออกแบบ", due: deadline(9), minutes: 17, members: [user.student.name, "ชนากานต์ สุขดี", "ศุภกิจ แสงทอง", "ปาริชาติ แก้วมา"] },
    { id: "orbit-reflection", course: courses[0], round: 1, title: "Reflection ก่อนเริ่มโครงงาน", due: deadline(-14), minutes: 17, members: orbitReviewMembers },
  ];
}

export type StudentHomework = ReturnType<typeof makeStudentHomework>[number];

export const homeworkDate = new Intl.DateTimeFormat("th-TH", { dateStyle: "long", timeStyle: "short" });

export const isHomeworkClosed = (task: StudentHomework) => task.due.getTime() <= Date.now();

export const reviewMembers = orbitReviewMembers;

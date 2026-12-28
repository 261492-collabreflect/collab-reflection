import { type Screen } from "../../types/index";
import { studentResultRecords } from "../../data/results";
import { Icon } from "../../components/ui/Icon";
import { type ResultCourse, courses } from "../../data/courses";
import { Button } from "../../components/ui/index";
import { StudentCourseHeader } from "../course/components";

export function StudentResultTabs({
  active,
  setScreen,
}: {
  active: "received" | "given";
  setScreen: (screen: Screen) => void;
}) {
  return (
    <div className="student-result-tabs">
      <button
        className={active === "received" ? "active" : ""}
        onClick={() => setScreen("results")}
      >
        ที่ฉันได้รับ
      </button>
      <button className={active === "given" ? "active" : ""} onClick={() => setScreen("my-review")}>
        ที่ฉันประเมิน
      </button>
    </div>
  );
}

export function ResultFeedbackPreview({
  record,
}: {
  record: (typeof studentResultRecords)[number];
}) {
  const summaries = [
    { label: "จุดแข็ง", icon: "spark", text: record.strength, tone: "bg-emerald-50 text-emerald-900" },
    { label: "ข้อเสนอแนะ", icon: "chart", text: record.improvement, tone: "bg-amber-50 text-amber-900" },
  ] as const;
  return (
    <div className="grid gap-2">
      {summaries.map(({ label, icon, text, tone }) => (
        <div key={label} className={`rounded-xl px-3.5 py-3 text-sm leading-relaxed ${tone}`}>
          <p className="mb-1 flex items-center gap-2 font-semibold">
            <Icon name={icon} size={16} /> {label}
          </p>
          <p>{text}</p>
        </div>
      ))}
    </div>
  );
}

export function CourseResultHeader({
  course,
  round,
  setScreen,
}: {
  course: ResultCourse;
  round?: number;
  setScreen: (screen: Screen) => void;
}) {
  return (
    <>
      <Button variant="ghost" className="min-h-11" onClick={() => setScreen("student-results")}>
        กลับไปผลลัพธ์ทุกวิชา
      </Button>
      {course.code === courses[0].code ? (
        <StudentCourseHeader active="ผลลัพธ์" setScreen={setScreen} round={round} />
      ) : (
        <div className="course-title-row mt-3">
          <div className="title-code">{course.code}</div>
          <div>
            <h1>{course.title}</h1>
            <p>{course.en} · {course.section} · {course.group}</p>
          </div>
        </div>
      )}
    </>
  );
}

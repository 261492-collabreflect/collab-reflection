import { useState } from "react";
import { Icon } from "../../components/ui/Icon";
import { Button, PageHead } from "../../components/ui/index";
import { type Screen, type CourseInfo } from "../../types/index";
import { studentCourseTabs } from "../../data/courses";

export function CreateCourseModal({
  close,
  create,
}: {
  close: () => void;
  create: (code: string, title: string) => void;
}) {
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  return (
    <div className="modal-overlay" onClick={close}>
      <div className="create-course-modal" onClick={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div className="round-modal-icon">
              <Icon name="book" />
            </div>
            <span>
              <h2>สร้างรายวิชาใหม่</h2>
              <p>กรอกข้อมูลพื้นฐานของรายวิชา</p>
            </span>
          </div>
          <button onClick={close}>
            <Icon name="x" />
          </button>
        </div>
        <div className="create-course-body">
          <div className="form-grid">
            <label className="field">
              <span>รหัสวิชา</span>
              <div>
                <input
                  placeholder="เช่น 261211"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                />
              </div>
            </label>
            <label className="field">
              <span>ตอน</span>
              <div>
                <input defaultValue="001" />
              </div>
            </label>
          </div>
          <label className="field">
            <span>ชื่อวิชา</span>
            <div>
              <input
                placeholder="ชื่อวิชาภาษาไทย"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </div>
          </label>
          <label className="field">
            <span>ภาคการศึกษา</span>
            <div>
              <input defaultValue="ภาคการศึกษาที่ 1/2568" />
              <Icon name="chevron" size={15} />
            </div>
          </label>
        </div>
        <div className="modal-actions">
          <Button variant="secondary" onClick={close}>
            ยกเลิก
          </Button>
          <Button disabled={!code || !title} onClick={() => create(code, title)}>
            สร้างรายวิชา
          </Button>
        </div>
      </div>
    </div>
  );
}

export function StudentCourseHeader({
  active,
  setScreen,
  round,
}: {
  active: string;
  setScreen: (screen: Screen) => void;
  round?: number;
}) {
  return (
    <>
      <div className="breadcrumb">
        <button onClick={() => setScreen("courses")}>วิชาของฉัน</button>
        <Icon name="chevron" size={14} />
        <button onClick={() => setScreen("student-course")}>261211</button>
        {round && (
          <>
            <Icon name="chevron" size={14} />
            <b>รอบที่ {round}</b>
          </>
        )}
      </div>
      <div className="course-title-row">
        <div className="title-code">261211</div>
        <div>
          <h1>การออกแบบซอฟต์แวร์</h1>
          <p>Software Design · ตอน 001 · ภาคการศึกษาที่ 1/2568</p>
        </div>
      </div>
      <div className="student-course-tabs">
        {studentCourseTabs.map(([label, target]) => (
          <button
            key={label}
            className={active === label ? "active" : ""}
            onClick={() => setScreen(target)}
          >
            {label}
          </button>
        ))}
      </div>
    </>
  );
}

export function CourseTabs({ active, setScreen }: { active: string; setScreen: (s: Screen) => void }) {
  const tabs = [
    ["ภาพรวม", "teacher-dashboard"],
    ["สมาชิกและกลุ่ม", "groups"],
    ["แบบประเมิน", "builder"],
    ["ผลลัพธ์", "responses"],
  ] as const;
  return (
    <div className="course-tabs">
      {tabs.map(([t, s]) => (
        <button key={t} aria-current={active === t ? "page" : undefined} className={active === t ? "active" : ""} onClick={() => setScreen(s)}>
          {t}
        </button>
      ))}
    </div>
  );
}

export function EmptyTeacherCourse({
  course,
  section,
  setScreen,
}: {
  course: CourseInfo;
  section: "สมาชิกและกลุ่ม" | "ผลลัพธ์";
  setScreen: (screen: Screen) => void;
}) {
  return (
    <div className="content-wrap wide">
      <PageHead title={section} description={`${course.code} · ${course.name}`} />
      <CourseTabs active={section} setScreen={setScreen} />
      <div className="card mt-4 p-5 text-slate-700">
        {section === "ผลลัพธ์" ? "ยังไม่มีผลตอบกลับในรายวิชานี้" : "ยังไม่มีรายชื่อสมาชิกหรือกลุ่มในต้นแบบของรายวิชานี้"}
      </div>
    </div>
  );
}

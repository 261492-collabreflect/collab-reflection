import { courses } from "../data/courses";
import { type Role } from "../types/index";
import { useState } from "react";
import { PageHead, Button, Badge } from "../components/ui/index";
import { Icon } from "../components/ui/Icon";
import { CreateCourseModal } from "../features/course/components";

export function Courses({
  role,
  openCourse,
  toast,
  pendingCount,
  openHomework,
  teacherCourses = courses,
  onCreateCourse,
}: {
  role: Role;
  openCourse: (course: (typeof courses)[number]) => void;
  toast: (s: string) => void;
  pendingCount: number;
  openHomework: () => void;
  teacherCourses?: (typeof courses);
  onCreateCourse?: (course: (typeof courses)[number]) => void;
}) {
  const [search, setSearch] = useState("");
  const [semester, setSemester] = useState("ทั้งหมด");
  const [createCourse, setCreateCourse] = useState(false);
  const visibleCourses = (role === "teacher" ? teacherCourses : courses).filter(
    (course) =>
      (semester === "ทั้งหมด" || semester === "1/2568") &&
      `${course.code} ${course.title} ${course.en}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div className="content-wrap">
      <PageHead
        title="รายวิชาของฉัน"
        description={
          role === "student"
            ? "ติดตามงานประเมินและฟีดแบ็กในแต่ละรายวิชา"
            : "จัดการรายวิชา สมาชิก และรอบการประเมิน"
        }
      >
        {role === "teacher" && (
          <Button icon="plus" onClick={() => setCreateCourse(true)}>
            สร้างรายวิชา
          </Button>
        )}
      </PageHead>
      {role === "student" && pendingCount > 0 && (
        <div className="todo-banner">
          <div className="todo-icon">
            <Icon name="clock" />
          </div>
          <div>
            <span>งานที่ต้องทำ</span>
            <h3>แบบประเมินที่รอส่ง {pendingCount} รายการ</h3>
            <p>ดูรายละเอียดและกำหนดส่งของแต่ละวิชาในเมนูการบ้าน</p>
          </div>
          <Button onClick={openHomework}>ดูการบ้านทั้งหมด</Button>
        </div>
      )}
      <div className="toolbar">
        <div className="search-box">
          <Icon name="search" size={19} />
          <input
            placeholder="ค้นหารหัสหรือชื่อวิชา..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <label className="filter-select">
          <Icon name="calendar" size={18} />
          <select value={semester} onChange={(event) => setSemester(event.target.value)}>
            <option value="ทั้งหมด">ทุกภาคการศึกษา</option>
            <option value="1/2568">ภาคการศึกษาที่ 1/2568</option>
            <option value="2/2567">ภาคการศึกษาที่ 2/2567</option>
          </select>
        </label>
        <button className="icon-btn">
          <Icon name="filter" size={18} />
        </button>
      </div>
      <div className="course-grid">
        {visibleCourses.map((course, i) => (
          <button className="course-card" key={course.code} onClick={() => openCourse(course)}>
            <div className={`course-cover ${course.color}`}>
              <div className="course-code">
                <span>{course.code}</span>
                <Icon name="book" size={25} />
              </div>
              <div className="course-pattern"></div>
              {i === 0 && <span className="notification-dot"></span>}
            </div>
            <div className="course-body">
              <div className="course-top">
                <Badge tone={course.tone}>{course.status}</Badge>
                <Icon name="more" size={19} />
              </div>
              <h2>{course.title}</h2>
              <span className="course-en">{course.en}</span>
              <div className="course-meta">
                <span>{course.section}</span>
                <i></i>
                <span>ภาค 1/2568</span>
              </div>
              <div className="course-separator"></div>
              <div className="course-team">
                <span>
                  <Icon name="group" size={18} />
                  {role === "student" ? course.group : `${course.students} นักศึกษา`}
                </span>
                <Icon name="arrow" size={18} />
              </div>
              <div className="round-progress">
                <div>
                  <span>{course.note}</span>
                  <b>{course.progress}%</b>
                </div>
                <div className="progress">
                  <span style={{ width: `${course.progress}%` }}></span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
      <div className="help-strip">
        <Icon name="info" />
        <div>
          <b>ต้องการความช่วยเหลือ?</b>
          <span>
            ดูคู่มือการใช้งาน Collab.Reflection สำหรับ{role === "student" ? "นักศึกษา" : "อาจารย์"}
          </span>
        </div>
        <button>
          ดูคู่มือ <Icon name="arrow" size={16} />
        </button>
      </div>
      {createCourse && (
        <CreateCourseModal
          close={() => setCreateCourse(false)}
          create={(code, title) => {
            if (teacherCourses.some((course) => course.code === code.trim())) {
              toast("รหัสวิชานี้มีอยู่แล้ว");
              return;
            }
            onCreateCourse?.({
              code,
              title,
              en: "New course",
              group: "ยังไม่มีกลุ่ม",
              students: 0,
              section: "ตอน 001",
              status: "เปิดรับ",
              tone: "blue",
              note: "ยังไม่มีรอบประเมิน",
              progress: 0,
              color: "course-blue",
            });
            setCreateCourse(false);
            toast("สร้างรายวิชาใหม่เรียบร้อยแล้ว");
          }}
        />
      )}
    </div>
  );
}

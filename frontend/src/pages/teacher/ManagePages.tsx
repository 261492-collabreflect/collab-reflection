import { type Screen, type CourseInfo } from "../../types/index";
import { useState } from "react";
import { Icon } from "../../components/ui/Icon";
import { Badge, Toggle, Button, ActionConfirm, PageHead, Avatar } from "../../components/ui/index";
import { type TeacherAssessment, dimensions } from "../../data/assessment";
import { CourseTabs } from "../../features/course/components";
import { RoundModal } from "../../features/dashboard/components";
import { studentRows } from "../../data/students";

export function CourseSettings({
  setScreen,
  toast,
  initialCourse,
  saveCourse,
}: {
  setScreen: (screen: Screen) => void;
  toast: (message: string) => void;
  initialCourse: CourseInfo;
  saveCourse: (course: CourseInfo) => void;
}) {
  const [visible, setVisible] = useState(true);
  const [course, setCourse] = useState(initialCourse);
  const update = (key: keyof typeof course, value: string) =>
    setCourse((current) => ({ ...current, [key]: value }));
  return (
    <div className="content-wrap course-settings-page">
      <div className="breadcrumb">
        <button onClick={() => setScreen("teacher-dashboard")}>261211</button>
        <Icon name="chevron" size={14} />
        <b>ตั้งค่ารายวิชา</b>
      </div>
      <div className="course-settings-head">
        <div>
          <span className="settings-icon">
            <Icon name="settings" />
          </span>
          <div>
            <h1>ตั้งค่ารายวิชา</h1>
            <p>แก้ไขข้อมูลพื้นฐานและรายละเอียดที่นักศึกษาจะเห็น</p>
          </div>
        </div>
        <Badge tone={visible ? "green" : "gray"}>{visible ? "เผยแพร่แล้ว" : "ซ่อนอยู่"}</Badge>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          saveCourse(course);
          toast("บันทึกการตั้งค่ารายวิชาแล้ว");
          setScreen("teacher-dashboard");
        }}
      >
        <section className="card course-settings-section">
          <div className="settings-section-title">
            <span>
              <Icon name="book" />
            </span>
            <div>
              <h2>ข้อมูลรายวิชา</h2>
              <p>ข้อมูลหลักสำหรับระบุรายวิชาในระบบ</p>
            </div>
          </div>
          <div className="course-settings-grid">
            <label className="settings-field">
              <span>รหัสวิชา</span>
              <input
                required
                value={course.code}
                onChange={(event) => update("code", event.target.value)}
              />
            </label>
            <label className="settings-field span-2">
              <span>ชื่อรายวิชา</span>
              <input
                required
                value={course.name}
                onChange={(event) => update("name", event.target.value)}
              />
            </label>
            <label className="settings-field">
              <span>ตอนเรียน</span>
              <input
                required
                value={course.section}
                onChange={(event) => update("section", event.target.value)}
              />
            </label>
            <label className="settings-field">
              <span>ภาคการศึกษา</span>
              <select
                value={course.semester}
                onChange={(event) => update("semester", event.target.value)}
              >
                <option value="1">ภาคการศึกษาที่ 1</option>
                <option value="2">ภาคการศึกษาที่ 2</option>
                <option value="summer">ภาคฤดูร้อน</option>
              </select>
            </label>
            <label className="settings-field">
              <span>ปีการศึกษา</span>
              <input
                required
                value={course.year}
                onChange={(event) => update("year", event.target.value)}
              />
            </label>
          </div>
        </section>
        <section className="card course-settings-section">
          <div className="settings-section-title">
            <span>
              <Icon name="info" />
            </span>
            <div>
              <h2>รายละเอียดการเรียนการสอน</h2>
              <p>ข้อมูลประกอบที่แสดงในหน้ารายวิชา</p>
            </div>
          </div>
          <div className="course-settings-grid">
            <label className="settings-field">
              <span>คณะ / วิทยาลัย</span>
              <input
                value={course.faculty}
                onChange={(event) => update("faculty", event.target.value)}
              />
            </label>
            <label className="settings-field">
              <span>สาขาวิชา</span>
              <input
                value={course.department}
                onChange={(event) => update("department", event.target.value)}
              />
            </label>
            <label className="settings-field">
              <span>อาจารย์ผู้สอน</span>
              <input
                value={course.instructor}
                onChange={(event) => update("instructor", event.target.value)}
              />
            </label>
            <label className="settings-field full">
              <span>คำอธิบายรายวิชา</span>
              <textarea
                maxLength={500}
                value={course.description}
                onChange={(event) => update("description", event.target.value)}
              ></textarea>
              <small>{course.description.length}/500</small>
            </label>
          </div>
        </section>
        <section className="card course-visibility-setting">
          <div>
            <span>
              <Icon name="eye" />
            </span>
            <p>
              <b>แสดงรายวิชาให้นักศึกษาเห็น</b>
              <small>นักศึกษาที่เป็นสมาชิกจะเข้าถึงหน้ารายวิชาและการบ้านได้</small>
            </p>
          </div>
          <Toggle on={visible} setOn={setVisible} />
        </section>
        <div className="course-settings-actions">
          <Button variant="secondary" onClick={() => setScreen("teacher-dashboard")}>
            ยกเลิก
          </Button>
          <Button type="submit" icon="check">
            บันทึกการเปลี่ยนแปลง
          </Button>
        </div>
      </form>
    </div>
  );
}

export function Builder({
  setScreen,
  toast,
  course,
  assessments,
  addAssessment,
  editAssessment,
}: {
  setScreen: (s: Screen) => void;
  toast: (s: string) => void;
  course: CourseInfo;
  assessments: TeacherAssessment[];
  addAssessment: (assessment: TeacherAssessment) => void;
  editAssessment: (assessment: TeacherAssessment) => void;
}) {
  const [roundModal, setRoundModal] = useState(false);
  const [confirmCopy, setConfirmCopy] = useState<TeacherAssessment | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState("");
  return (
    <div className="content-wrap wide">
      <div className="breadcrumb">
        <button onClick={() => setScreen("courses")}>รายวิชาของฉัน</button>
        <Icon name="chevron" size={14} />
        <button onClick={() => setScreen("teacher-dashboard")}>{course.code}</button>
        <Icon name="chevron" size={14} />
        <b>แบบประเมิน</b>
      </div>
      <div className="teacher-course-head">
        <div>
          <span>{course.code} · {course.name}</span>
          <h1>จัดการแบบประเมิน</h1>
          <p>จัดการรอบประเมิน คำถาม และกำหนดส่ง</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" icon="calendar" onClick={() => setRoundModal(true)}>สร้างรอบประเมิน</Button>
          <Button icon="plus" onClick={() => setIsCreating(true)}>สร้างแบบประเมิน</Button>
        </div>
      </div>
      <CourseTabs active="แบบประเมิน" setScreen={setScreen} />
      {isCreating && (
        <form className="card mb-4 flex flex-wrap items-end gap-3 p-4" onSubmit={(event) => {
          event.preventDefault();
          if (!newName.trim()) return;
          addAssessment({ id: crypto.randomUUID(), name: newName.trim(), questions: 7, rounds: 0, status: "ร่าง", responses: 0 });
          setNewName("");
          setIsCreating(false);
          toast("สร้างแบบร่างแล้ว");
        }}>
          <label className="grid min-w-0 flex-1 gap-1 text-sm font-medium">
            ชื่อแบบประเมิน
            <input autoFocus required maxLength={100} className="min-h-11 w-full rounded-lg border border-slate-300 px-3 focus-visible:outline-2 focus-visible:outline-blue-700" value={newName} onChange={(event) => setNewName(event.target.value)} />
          </label>
          <Button variant="secondary" onClick={() => setIsCreating(false)}>ยกเลิก</Button>
          <Button type="submit" disabled={!newName.trim()}>สร้างแบบร่าง</Button>
        </form>
      )}
      <div className="assessment-list">
        {!assessments.length && <div className="card p-5 text-slate-700">ยังไม่มีแบบประเมินสำหรับรายวิชานี้</div>}
        {assessments.map((assessment, i) => (
          <article className="assessment-card card" key={assessment.id}>
            <div className={`assessment-icon ${i ? "draft" : ""}`}>
              <Icon name="edit" />
            </div>
            <div className="assessment-info">
              <div>
                <h2>{assessment.name}</h2>
                <Badge tone={assessment.status === "ร่าง" ? "gray" : "green"}>
                  {assessment.status}
                </Badge>
              </div>
              <p>
                {assessment.questions} คำถาม · {assessment.rounds} รอบ · {assessment.responses}{" "}
                ผลตอบกลับ
              </p>
              {assessment.responses > 0 && (
                <span className="edit-warning">
                  <Icon name="warning" size={14} />
                  การแก้ไขอาจกระทบผลที่มีอยู่
                </span>
              )}
            </div>
            <div className="assessment-actions">
              <Button variant="secondary" icon="edit" onClick={() => editAssessment(assessment)}>
                แก้ไขแบบประเมิน
              </Button>
              <button onClick={() => setConfirmCopy(assessment)}>
                <Icon name="file" size={16} />
                ทำสำเนา
              </button>
              {assessment.responses > 0 && <button onClick={() => setScreen("responses")}>
                <Icon name="chart" size={16} />
                ดูผลตอบกลับ
              </button>}
            </div>
          </article>
        ))}
      </div>
      {roundModal && (
        <RoundModal
          close={() => setRoundModal(false)}
          created={() => {
            setRoundModal(false);
            toast("สร้างรอบประเมินแล้ว");
          }}
        />
      )}
      {confirmCopy && (
        <ActionConfirm
          title="ทำสำเนาแบบประเมิน?"
          description="ระบบจะสร้างแบบร่างใหม่พร้อมคำถามและการตั้งค่าเดิม"
          confirmLabel="ทำสำเนา"
          close={() => setConfirmCopy(null)}
          confirm={() => {
            addAssessment({ ...confirmCopy, id: crypto.randomUUID(), name: `${confirmCopy.name} (สำเนา)`, status: "ร่าง", responses: 0 });
            setConfirmCopy(null);
            toast("ทำสำเนาแบบประเมินแล้ว");
          }}
        />
      )}
    </div>
  );
}

export function QuestionBuilder({
  setScreen,
  toast,
  course,
  assessment,
}: {
  setScreen: (s: Screen) => void;
  toast: (s: string) => void;
  course: CourseInfo;
  assessment: TeacherAssessment;
}) {
  const [publishScore, setPublishScore] = useState(true);
  const [publishFeedback, setPublishFeedback] = useState(false);
  const [deletedQuestions, setDeletedQuestions] = useState<number[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [extraQuestions, setExtraQuestions] = useState(0);
  return (
    <div className="content-wrap wide">
      <div className="breadcrumb">
        <button onClick={() => setScreen("courses")}>รายวิชาของฉัน</button>
        <Icon name="chevron" size={14} />
        <button onClick={() => setScreen("teacher-dashboard")}>{course.code}</button>
        <Icon name="chevron" size={14} />
        <b>แบบประเมิน</b>
      </div>
      <div className="teacher-course-head">
        <div>
          <span>{course.code} · {course.name}</span>
          <h1>แก้ไขแบบประเมิน</h1>
          <p>{assessment.name}</p>
        </div>
        <div>
          <Button variant="secondary" icon="eye" onClick={() => toast("เปิดตัวอย่างมุมมองนักศึกษาแล้ว")}>
            ดูตัวอย่างมุมมองนักศึกษา
          </Button>
          <Button onClick={() => toast("บันทึกแบบประเมินแล้ว")}>บันทึก</Button>
        </div>
      </div>
      <CourseTabs active="แบบประเมิน" setScreen={setScreen} />
      {assessment.responses > 0 && <div className="builder-warning">
        <Icon name="warning" />
        <div>
          <b>การแก้ไขอาจกระทบผลที่มีอยู่</b>
          <span>มีนักศึกษา {assessment.responses} คนตอบแบบประเมินนี้แล้ว โปรดตรวจสอบก่อนบันทึก</span>
        </div>
      </div>}
      <div className="builder-layout">
        <section>
          <div className="template-banner">
            <div>
              <Icon name="spark" />
              <p>
                <b>แม่แบบ: CATME 5 มิติ + คำถามเขียนตอบ 2 ข้อ</b>
                <span>ปรับแต่งคำถาม คำอธิบาย และน้ำหนักได้ตามต้องการ</span>
              </p>
            </div>
            <Button variant="secondary">เปลี่ยนแม่แบบ</Button>
          </div>
          <div className="builder-head">
            <div>
              <h2>คำถามทั้งหมด</h2>
              <p>ลากเพื่อจัดลำดับคำถาม</p>
            </div>
            <Badge tone="blue">7 คำถาม</Badge>
          </div>
          {dimensions.map((d, i) =>
            deletedQuestions.includes(i) ? null : (
              <article className="question-card" key={d[0]}>
                <button className="drag">
                  <span></span>
                  <span></span>
                  <span></span>
                </button>
                <div className="q-number">{i + 1}</div>
                <div className="q-content">
                  <div>
                    <select className="question-type" defaultValue="rating">
                      <option value="rating">ให้คะแนน 1–5</option>
                      <option value="text">เขียนตอบ</option>
                    </select>
                    <span>
                      น้ำหนัก <input className="weight-input" defaultValue="20" /> %
                    </span>
                  </div>
                  <input className="question-title-input" defaultValue={d[0]} />
                  <textarea className="question-desc-input" defaultValue={d[1]} />
                  <div className="level-mini">
                    <span>
                      <b>1</b>
                      <input defaultValue={d[2]} />
                    </span>
                    <span>
                      <b>3</b>
                      <input defaultValue={d[3]} />
                    </span>
                    <span>
                      <b>5</b>
                      <input defaultValue={d[4]} />
                    </span>
                  </div>
                </div>
                <div className="q-actions">
                  <button>
                    <Icon name="edit" size={17} />
                  </button>
                  <button onClick={() => setDeleteTarget(i)} aria-label={`ลบคำถาม ${d[0]}`}>
                    <Icon name="x" size={17} />
                  </button>
                </div>
              </article>
            ),
          )}
          {Array.from({ length: extraQuestions }).map((_, i) => (
            <article className="question-card" key={`extra-${i}`}>
              <button className="drag">
                <span></span>
                <span></span>
                <span></span>
              </button>
              <div className="q-number">{dimensions.length + i + 1}</div>
              <div className="q-content">
                <div>
                  <select className="question-type">
                    <option>เขียนตอบ</option>
                    <option>ให้คะแนน 1–5</option>
                  </select>
                  <span>ไม่มีน้ำหนักคะแนน</span>
                </div>
                <input className="question-title-input" placeholder="พิมพ์คำถามใหม่..." />
                <textarea className="question-desc-input" placeholder="คำอธิบายเพิ่มเติม" />
              </div>
              <div className="q-actions">
                <button onClick={() => setExtraQuestions((count) => Math.max(0, count - 1))}>
                  <Icon name="x" size={17} />
                </button>
              </div>
            </article>
          ))}
          <button className="add-question" onClick={() => setExtraQuestions((count) => count + 1)}>
            <Icon name="plus" />
            เพิ่มคำถาม
          </button>
        </section>
        <aside className="builder-side">
          <div className="card weight-card">
            <div className="weight-ring">
              <span>
                100<small>%</small>
              </span>
            </div>
            <div>
              <h3>น้ำหนักคะแนนรวม</h3>
              <p>คำถามให้คะแนน 5 มิติ</p>
              <Badge tone="green">ครบ 100%</Badge>
            </div>
          </div>
          <div className="card publish-card">
            <h3>การเผยแพร่ผล</h3>
            <p>กำหนดสิ่งที่นักศึกษาจะมองเห็น</p>
            <div>
              <span>
                <b>เผยแพร่คะแนน</b>
                <small>คะแนนเฉลี่ยในแต่ละมิติ</small>
              </span>
              <Toggle on={publishScore} setOn={setPublishScore} />
            </div>
            <div>
              <span>
                <b>เผยแพร่ฟีดแบ็ก</b>
                <small>ข้อความแบบไม่ระบุตัวตน</small>
              </span>
              <Toggle on={publishFeedback} setOn={setPublishFeedback} />
            </div>
            <div className="publish-info">
              <Icon name="info" size={16} />
              เปลี่ยนการตั้งค่าได้ในระดับรอบ กลุ่ม หรือรายบุคคล
            </div>
            <Button className="full" onClick={() => toast("เผยแพร่ผลให้นักศึกษาแล้ว")}>
              เผยแพร่ผล
            </Button>
          </div>
        </aside>
      </div>
      {deleteTarget !== null && (
        <ActionConfirm
          title="ลบคำถามนี้?"
          description="คำถามและน้ำหนักที่กำหนดไว้จะถูกนำออกจากแบบประเมิน"
          confirmLabel="ลบคำถาม"
          close={() => setDeleteTarget(null)}
          confirm={() => {
            setDeletedQuestions((items) => [...items, deleteTarget]);
            setDeleteTarget(null);
            toast("ลบคำถามแล้ว");
          }}
        />
      )}
    </div>
  );
}

export function Members({
  setScreen,
  toast,
}: {
  setScreen: (screen: Screen) => void;
  toast: (message: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("ทั้งหมด");
  const [confirmExport, setConfirmExport] = useState(false);
  const rows = studentRows.filter(
    (student) =>
      (group === "ทั้งหมด" || student[3] === group) &&
      `${student[0]} ${student[1]} ${student[2]}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div className="content-wrap wide">
      <PageHead title="สมาชิกในรายวิชา" description="261211 การออกแบบซอฟต์แวร์ · นักศึกษา 42 คน">
        <Button variant="secondary" icon="download" onClick={() => setConfirmExport(true)}>
          ส่งออก
        </Button>
        <Button icon="upload" onClick={() => toast("เปิดหน้าต่างนำเข้ารายชื่อแล้ว")}>
          นำเข้ารายชื่อ
        </Button>
      </PageHead>
      <CourseTabs active="สมาชิกและกลุ่ม" setScreen={setScreen} />
      <section className="card members-table">
        <div className="members-toolbar">
          <div className="search-box">
            <Icon name="search" size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ค้นหาชื่อ รหัส หรืออีเมล..."
            />
          </div>
          <label className="filter-select">
            <Icon name="group" size={17} />
            <select value={group} onChange={(event) => setGroup(event.target.value)}>
              <option>ทั้งหมด</option>
              <option>Team A</option>
              <option>Team B</option>
              <option>ยังไม่มีกลุ่ม</option>
            </select>
          </label>
          <span>พบ {rows.length} รายการ</span>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>นักศึกษา</th>
                <th>รหัสนักศึกษา</th>
                <th>อีเมล</th>
                <th>กลุ่ม</th>
                <th>สถานะ</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((student, i) => (
                <tr key={student[1]}>
                  <td>
                    <Avatar
                      name={student[0]}
                      color={["blue", "purple", "green", "orange"][i % 4]}
                      size="sm"
                    />
                    <b>{student[0]}</b>
                  </td>
                  <td>{student[1]}</td>
                  <td>{student[2]}</td>
                  <td>
                    <Badge tone={student[3] === "ยังไม่มีกลุ่ม" ? "amber" : "blue"}>{student[3]}</Badge>
                  </td>
                  <td>
                    <Badge tone={student[4] === "ใช้งานอยู่" ? "green" : "gray"}>{student[4]}</Badge>
                  </td>
                  <td>
                    <button>
                      <Icon name="more" size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {confirmExport && (
        <ActionConfirm
          title="ส่งออกรายชื่อนักศึกษา?"
          description={`ส่งออกข้อมูล ${rows.length} รายการเป็นไฟล์ Excel`}
          confirmLabel="ส่งออก Excel"
          close={() => setConfirmExport(false)}
          confirm={() => {
            setConfirmExport(false);
            toast("ส่งออกรายชื่อเรียบร้อยแล้ว");
          }}
        />
      )}
    </div>
  );
}

export function Groups({ setScreen, course }: { setScreen: (s: Screen) => void; course: CourseInfo }) {
  const teams: [string, string[]][] = [
    ["Team A", ["ณัฐชา พรหมมา", "ชยพล วงศ์ดี", "มนัสวี อินทร์แก้ว", "ภัทรดนัย คำมี"]],
    ["Team B", ["ชนากานต์ สุขดี", "ศุภกิจ แสงทอง", "ปาริชาติ แก้วมา"]],
    ["Team C", ["ธนภัทร สุวรรณ", "วิรากานต์ ใจดี"]],
  ];
  const [expandedTeams, setExpandedTeams] = useState(["Team A"]);
  const [groupMethod, setGroupMethod] = useState<"teacher" | "student">("teacher");
  const [maxMembers, setMaxMembers] = useState("4");
  const [view, setView] = useState<"groups" | "table">("groups");
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("ทุกกลุ่ม");
  const toggleTeam = (team: string) =>
    setExpandedTeams((items) =>
      items.includes(team) ? items.filter((item) => item !== team) : [...items, team],
    );
  return (
    <div className="content-wrap wide">
      <PageHead title="สมาชิกและกลุ่ม" description={`${course.code} · ${course.name}`} />
      <CourseTabs active="สมาชิกและกลุ่ม" setScreen={setScreen} />
      <div className="groups-top-toolbar">
        <div className="search-box">
          <Icon name="search" size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ค้นหานักศึกษา..."
          />
        </div>
        <div className="view-segment">
          <button className={view === "groups" ? "active" : ""} onClick={() => setView("groups")}>
            <Icon name="group" size={16} />
            กลุ่ม
          </button>
          <button className={view === "table" ? "active" : ""} onClick={() => setView("table")}>
            <Icon name="menu" size={16} />
            ตาราง
          </button>
        </div>
        <div className="group-method-toggle">
          <span>
            <b>{groupMethod === "student" ? "นักศึกษาเลือกเอง" : "อาจารย์จัดให้"}</b>
            <small>{groupMethod === "student" ? "เปิดให้นักศึกษาเลือกกลุ่ม" : "อาจารย์เป็นผู้จัดกลุ่ม"}</small>
          </span>
          <Toggle
            on={groupMethod === "student"}
            setOn={(enabled) => setGroupMethod(enabled ? "student" : "teacher")}
          />
        </div>
        <label>
          สูงสุด{" "}
          <select value={maxMembers} onChange={(event) => setMaxMembers(event.target.value)}>
            <option value="3">3 คน</option>
            <option value="4">4 คน</option>
            <option value="5">5 คน</option>
            <option value="6">6 คน</option>
          </select>
        </label>
        <Button variant="secondary" icon="upload">
          นำเข้ารายชื่อ
        </Button>
        <Button icon="plus">สร้างกลุ่ม</Button>
      </div>
      {view === "groups" ? (
        <div className="group-management-grid">
          <div className="groups-main">
            <section className="team-accordion">
              {teams.map((t, i) => (
                <article
                  className={`team-card ${expandedTeams.includes(t[0]) ? "expanded" : ""}`}
                  key={t[0]}
                >
                  <button
                    className="team-card-head"
                    onClick={() => toggleTeam(t[0])}
                    aria-expanded={expandedTeams.includes(t[0])}
                  >
                    <div>
                      <span className={`team-color c${i}`}></span>
                      <h3>{t[0]}</h3>
                      <Badge tone={t[1].length === 4 ? "green" : "gray"}>{t[1].length}/4 คน</Badge>
                    </div>
                    <Icon name="chevron" size={18} />
                  </button>
                  {expandedTeams.includes(t[0]) && (
                    <div className="team-card-body">
                      {t[1].map((n) => (
                        <div className="team-member" draggable key={n}>
                          <Avatar name={n} size="sm" />
                          <b>{n}</b>
                          <span>ลากเพื่อย้ายกลุ่ม</span>
                          <Icon name="menu" size={16} />
                          <button aria-label={`นำ ${n} ออกจากกลุ่ม`}>
                            <Icon name="x" size={15} />
                          </button>
                        </div>
                      ))}
                      <button className="drop-slot">
                        <Icon name="plus" size={16} />
                        วางนักศึกษาที่นี่
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </section>
          </div>
          <aside className="ungrouped-card sticky">
            <h3>
              ยังไม่มีกลุ่ม <Badge tone="amber">3</Badge>
            </h3>
            <p>ลากนักศึกษาไปวางในกลุ่มด้านซ้าย</p>
            <div className="ungrouped-members">
              {["ชุติมา คำปัน", "กิตติศักดิ์ ดีพร้อม", "นภัสสร ใจงาม"].map((n) => (
                <div className="draggable" draggable key={n}>
                  <Avatar name={n} size="sm" />
                  <span>
                    <b>{n}</b>
                    <small>6506102xx</small>
                  </span>
                  <Icon name="menu" size={17} />
                </div>
              ))}
            </div>
          </aside>
        </div>
      ) : (
        <section className="card group-table-view">
          <div className="group-table-filter">
            <label className="filter-select">
              <Icon name="filter" size={16} />
              <select value={groupFilter} onChange={(event) => setGroupFilter(event.target.value)}>
                <option>ทุกกลุ่ม</option>
                <option>Team A</option>
                <option>Team B</option>
                <option>Team C</option>
                <option>ยังไม่มีกลุ่ม</option>
              </select>
            </label>
            <span>นักศึกษา 42 คน</span>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>นักศึกษา</th>
                  <th>รหัส</th>
                  <th>อีเมล</th>
                  <th>กลุ่ม</th>
                </tr>
              </thead>
              <tbody>
                {studentRows
                  .filter(
                    (student) =>
                      (groupFilter === "ทุกกลุ่ม" || student[3] === groupFilter) &&
                      `${student[0]} ${student[1]}`.includes(search),
                  )
                  .map((student, i) => (
                    <tr key={student[1]}>
                      <td>
                        <Avatar
                          name={student[0]}
                          color={["blue", "purple", "green", "orange"][i % 4]}
                          size="sm"
                        />
                        <b>{student[0]}</b>
                      </td>
                      <td>{student[1]}</td>
                      <td>{student[2]}</td>
                      <td>
                        <Badge tone={student[3] === "ยังไม่มีกลุ่ม" ? "amber" : "blue"}>
                          {student[3]}
                        </Badge>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

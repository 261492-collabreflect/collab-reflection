import { type Screen, type CourseInfo } from "../../types/index";
import { type DashboardStudent, type TeacherReviewNotes, dashboardFlag, dashboardGap, dashboardAverage, scoreGapLabel, emptyTeacherReviewNote, dashboardStudents, studentRows } from "../../data/students";
import { useState, useRef } from "react";
import { Icon } from "../../components/ui/Icon";
import { Button, Badge, Avatar, ActionConfirm, PageHead, Toggle } from "../../components/ui/index";
import { CourseTabs } from "../../features/course/components";
import { StudentSummaryCard, RoundBoxPlot, StudentReviewDialog, ClassBoxPlot } from "../../features/dashboard/components";
import { dimensions } from "../../data/assessment";

export function TeacherDashboard({
  setScreen,
  toast,
  course,
  students,
  reviewedIds,
  markReviewed,
  notes,
  setNote,
}: {
  setScreen: (s: Screen) => void;
  toast: (s: string) => void;
  course: CourseInfo;
  students: DashboardStudent[];
  reviewedIds: string[];
  markReviewed: (id: string) => void;
} & TeacherReviewNotes) {
  const [confirmExport, setConfirmExport] = useState(false);
  const [viewLevel, setViewLevel] = useState<"course" | "team" | "individual">("course");
  const [selectedTeam, setSelectedTeam] = useState(students[0]?.team ?? "");
  const [selectedId, setSelectedId] = useState(students[0]?.id);
  const [drawerId, setDrawerId] = useState<string>();
  const [studentSearch, setStudentSearch] = useState("");
  const teams = [...new Set(students.map((student) => student.team))];
  const selected = students.find((student) => student.id === selectedId);
  const scoped = students.filter((student) =>
    viewLevel === "team" ? student.team === selectedTeam : viewLevel === "individual" ? student.id === selectedId : true,
  );
  const scopeLabel = viewLevel === "team" ? selectedTeam : viewLevel === "individual" ? selected?.name : "ทั้งวิชา";
  const query = studentSearch.trim().toLowerCase();
  const tableRows = scoped.filter((student) => `${student.name} ${student.id}`.toLowerCase().includes(query));
  const submitted = scoped.filter((student) => student.submitted).length;
  const complete = scoped.filter((student) => student.complete).length;
  const flagged = scoped.filter(dashboardFlag).sort((a, b) => Math.abs(dashboardGap(b)) - Math.abs(dashboardGap(a)));
  const drawerStudent = scoped.find((student) => student.id === drawerId);
  const moveStudent = (direction: -1 | 1) => {
    const position = scoped.findIndex((student) => student.id === drawerId);
    if (position >= 0) setDrawerId(scoped[(position + direction + scoped.length) % scoped.length].id);
  };
  const changeLevel = (level: typeof viewLevel) => {
    setViewLevel(level);
    setStudentSearch("");
    setDrawerId(undefined);
  };
  return (
    <div className="content-wrap wide">
      <div className="breadcrumb">
        <button onClick={() => setScreen("courses")}>รายวิชาของฉัน</button>
        <Icon name="chevron" size={14} />
        <span>{course.code}</span>
        <Icon name="chevron" size={14} />
        <b>ภาพรวม</b>
      </div>
      <div className="teacher-course-head">
        <div>
          <span>
            {course.code} · ตอน {course.section}
          </span>
          <h1>{course.name}</h1>
          <p>
            ภาคการศึกษาที่ {course.semester}/{course.year}{students.length ? ` · ข้อมูลตัวอย่าง ${students.length} คน · ${teams.length} ทีม` : ""}
          </p>
        </div>
        <Button variant="secondary" icon="settings" onClick={() => setScreen("course-settings")}>
          ตั้งค่ารายวิชา
        </Button>
      </div>
      <CourseTabs active="ภาพรวม" setScreen={setScreen} />
      {!students.length ? (
        <div className="card p-5 text-slate-700">ยังไม่มีข้อมูลผลการประเมินสำหรับรายวิชานี้</div>
      ) : <>
      <div className="dashboard-filter">
        <div>
          <span>รอบประเมิน</span>
          <b>รอบที่ 3</b>
        </div>
        <Badge tone="blue">เปิดรับ</Badge>
        <div className="push-right">
          <Button variant="secondary" icon="bell" disabled={submitted === scoped.length} onClick={() => toast(`จำลองแจ้งเตือนผู้ที่ยังไม่ส่ง ${scoped.length - submitted} คน`)}>
            แจ้งเตือนผู้ที่ยังไม่ส่ง
          </Button>
          <Button icon="settings" onClick={() => setScreen("builder")}>
            ตั้งค่ารอบประเมิน
          </Button>
        </div>
      </div>
      <div className="dashboard-level-control max-w-full flex-wrap" role="group" aria-label="ขอบเขตผลการประเมิน">
        {([["course", "ทั้งวิชา"], ["team", "รายทีม"], ["individual", "รายบุคคล"]] as const).map(([level, label]) => (
          <button key={level} aria-pressed={viewLevel === level} className={`${viewLevel === level ? "active" : ""} min-h-11`} onClick={() => changeLevel(level)}>{label}</button>
        ))}
      </div>
      {viewLevel === "team" && (
        <div className="team-pills">
          {teams.map((team) => (
            <button
              key={team}
              aria-pressed={selectedTeam === team}
              className={selectedTeam === team ? "active" : ""}
              onClick={() => { setSelectedTeam(team); setDrawerId(undefined); setStudentSearch(""); }}
            >
              {team}
              <b>{students.filter((student) => student.team === team).length}</b>
            </button>
          ))}
        </div>
      )}
      {viewLevel === "individual" && (
        <div className="individual-picker">
          <Icon name="search" size={18} />
          <select aria-label="เลือกนักศึกษา" onChange={(event) => { setSelectedId(event.target.value); setDrawerId(undefined); }} value={selectedId}>
            {students.map((student) => (
              <option key={student.id} value={student.id}>{student.name} · {student.team}</option>
            ))}
          </select>
        </div>
      )}
      <p className="my-3 text-sm font-medium text-slate-700" aria-live="polite">กำลังแสดง: {scopeLabel} · {scoped.length} คน</p>
      <div className="stats-grid">
        {([
          ["blue", "send", "ส่งแบบประเมินแล้ว", `${submitted} / ${scoped.length}`, "คน"],
          ["indigo", "chart", "คะแนนเฉลี่ยจากเพื่อน", dashboardAverage(scoped.map((student) => student.peer)).toFixed(2), "/ 5.0"],
          ["amber", "warning", "นักศึกษาที่ควรดู", String(flagged.length), "คน"],
          ["green", "check", "อัตราการตอบครบ", `${Math.round(complete / scoped.length * 100)}%`, `${complete} จาก ${scoped.length} คน`],
        ] as const).map(([color, icon, label, value, unit]) => (
          <article key={label}>
            <div className={`stat-icon ${color}`}><Icon name={icon} /></div>
            <div><span>{label}</span><strong>{value} <small>{unit}</small></strong></div>
          </article>
        ))}
      </div>
      {viewLevel === "individual" && selected && (
        <StudentSummaryCard student={selected} openDetail={() => setDrawerId(selected.id)} />
      )}
      {viewLevel !== "individual" && (
        <>
          <div className="analytics-grid">
            <section className="card scatter-card">
              <div className="section-title">
                <div>
                  <h2>ตัวเอง vs เพื่อน</h2>
                  <p>เปรียบเทียบการรับรู้ตนเองกับมุมมองของเพื่อน</p>
                </div>
                <div className="scatter-search">
                  <Icon name="search" size={16} />
                  <input
                    placeholder="ค้นหาชื่อ..."
                    aria-label="ค้นหานักศึกษาในกราฟ"
                    value={studentSearch}
                    onChange={(event) => setStudentSearch(event.target.value)}
                  />
                  {query && tableRows.length > 0 && (
                    <button aria-label="เปิดรายละเอียดผลการค้นหา" onClick={() => setDrawerId(tableRows[0].id)}>
                      <Icon name="arrow" size={15} />
                    </button>
                  )}
                </div>
              </div>
              <div className="scatter">
                <span className="quad q1">จุดแข็งที่ยังไม่เห็นในตัวเอง</span>
                <span className="quad q2">จุดแข็งที่รู้ตัว</span>
                <span className="quad q3">โอกาสพัฒนาที่รับรู้ร่วมกัน</span>
                <span className="quad q4">จุดบอดที่ควรสำรวจ</span>
                <i className="diag"></i>
                {scoped.filter((student) => student.submitted).map((point) => {
                  const highlighted = drawerId === point.id || (query && tableRows.includes(point));
                  return (
                    <button
                      key={point.name}
                      className={`dot team-${point.team.slice(-1).toLowerCase()} ${highlighted ? "selected" : ""}`}
                      aria-label={`${point.name} ตนเอง ${point.self.toFixed(1)} จากเพื่อน ${point.peer.toFixed(1)}`}
                      style={{ left: `${point.self * 19}%`, bottom: `${point.peer * 19}%` }}
                      onClick={() => setDrawerId(point.id)}
                    >
                      <span className="dot-tooltip">
                        <b>{point.name}</b>
                        <small>{point.team}</small>
                        <small>
                          ตนเอง {point.self.toFixed(1)} · เพื่อน {point.peer.toFixed(1)}
                        </small>
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="axis x">
                คะแนนที่ประเมินตนเอง <Icon name="arrow" size={14} />
              </div>
              <div className="axis y">คะแนนจากเพื่อน</div>
              {(
                <div className="team-legend">
                  <span>
                    <i></i>
                    {scopeLabel}
                  </span>
                  <small>มีคะแนนทั้งสองแบบ {submitted} จาก {scoped.length} คน</small>
                </div>
              )}
            </section>
            <aside className="card signals">
              <div className="section-title">
                <div>
                  <h2>สัญญาณที่ควรดู</h2>
                  <p>เรียงตามระดับความสำคัญ</p>
                </div>
                <Badge tone={flagged.length ? "amber" : "gray"}>{flagged.length} รายการ</Badge>
              </div>
              {flagged.length === 0 && <div className="py-4 text-sm text-slate-700">ไม่พบสัญญาณในขอบเขตนี้</div>}
              {flagged.map((student, i) => (
                <button key={student.id} onClick={() => setDrawerId(student.id)}>
                  <span className={`signal-level level-${i}`}></span>
                  <div>
                    <small>{student.team}</small>
                    <b>{student.name}</b>
                    <p>{dashboardGap(student) < 0 ? "ให้คะแนนตนเองสูงกว่าเพื่อน" : "ให้คะแนนตนเองต่ำกว่าเพื่อน"}</p>
                  </div>
                  <strong>{scoreGapLabel(dashboardGap(student))}</strong>
                  <Icon name="chevron" size={16} />
                </button>
              ))}
            </aside>
          </div>
        </>
      )}
      <section className="card data-table">
        <div className="table-head">
          <div>
            <h2>ผลรายบุคคล</h2>
            <p>{scopeLabel} · แสดง {tableRows.length} จาก {scoped.length} คน</p>
          </div>
          <div className="search-box">
            <Icon name="search" size={17} />
            <input aria-label="ค้นหาในตารางผลรายบุคคล" placeholder="ค้นหาชื่อหรือรหัส..." value={studentSearch} onChange={(event) => setStudentSearch(event.target.value)} />
          </div>
          <Button variant="secondary" icon="download" disabled={!tableRows.length} onClick={() => setConfirmExport(true)}>
            ส่งออก CSV
          </Button>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>นักศึกษา</th>
                <th>ทีม</th>
                <th>ตนเอง</th>
                <th>เพื่อน</th>
                <th>ส่วนต่าง</th>
                <th>สถานะ</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {tableRows.length === 0 && <tr><td colSpan={7}>ไม่พบนักศึกษาที่ตรงกับคำค้น</td></tr>}
              {tableRows.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <Avatar
                        name={student.name}
                        size="sm"
                      />
                      <div>
                        <b>{student.name}</b>
                        <span>{student.id}</span>
                      </div>
                    </td>
                    <td>{student.team}</td>
                    <td>{student.submitted ? student.self.toFixed(1) : "–"}</td>
                    <td>
                      <b>{student.peer.toFixed(1)}</b>
                    </td>
                    <td className={dashboardGap(student) < 0 ? "negative" : "positive"}>{student.submitted ? scoreGapLabel(dashboardGap(student)) : "–"}</td>
                    <td>
                      <Badge tone={!student.submitted ? "gray" : dashboardFlag(student) ? "amber" : "green"}>
                        {!student.submitted ? "ยังไม่ส่ง" : dashboardFlag(student) ? reviewedIds.includes(student.id) ? "ตรวจแล้ว" : "ควรดู" : "ปกติ"}
                      </Badge>
                    </td>
                    <td>
                      <button className="grid size-11 place-items-center rounded-lg hover:bg-blue-50" aria-label={`ดูรายละเอียด ${student.name}`} onClick={() => setDrawerId(student.id)}>
                        <Icon name="chevron" size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
      {viewLevel !== "individual" && <section className="card trend-card">
        <div>
          <h2>แนวโน้มคะแนนเฉลี่ย</h2>
          <p>การกระจายคะแนนจากเพื่อนในแต่ละรอบ · {scopeLabel}</p>
        </div>
        <RoundBoxPlot students={scoped} />
      </section>}
      {drawerStudent && (
        <StudentReviewDialog
          student={drawerStudent}
          close={() => setDrawerId(undefined)}
          previous={scoped.length > 1 ? () => moveStudent(-1) : undefined}
          next={scoped.length > 1 ? () => moveStudent(1) : undefined}
          note={notes[drawerStudent.id] ?? emptyTeacherReviewNote}
          updateNote={(note) => setNote(drawerStudent.id, note)}
          reviewed={reviewedIds.includes(drawerStudent.id)}
          markReviewed={dashboardFlag(drawerStudent) && !reviewedIds.includes(drawerStudent.id) ? () => {
            markReviewed(drawerStudent.id);
            toast("ทำเครื่องหมายว่าตรวจแล้ว");
          } : undefined}
        />
      )}
      {confirmExport && (
        <ActionConfirm
          title="ส่งออกผลรายบุคคล?"
          description={`ส่งออก ${tableRows.length} คนจากมุมมอง ${scopeLabel}`}
          confirmLabel="ส่งออก CSV"
          close={() => setConfirmExport(false)}
          confirm={() => {
            setConfirmExport(false);
            const rows = [["รหัสนักศึกษา", "ชื่อ", "ทีม", "คะแนนตนเอง", "คะแนนจากเพื่อน", "ส่วนต่าง"], ...tableRows.map((student) => [
              student.id, student.name, student.team, student.submitted ? student.self.toFixed(1) : "",
              student.peer.toFixed(1), student.submitted ? dashboardGap(student).toFixed(1) : "",
            ])];
            const file = new Blob(["\uFEFF", rows.map((row) => row.join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
            const url = URL.createObjectURL(file);
            const download = document.createElement("a");
            download.href = url;
            download.download = `${course.code}-round-3.csv`;
            download.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            toast("ส่งออกผลในมุมมองนี้แล้ว");
          }}
        />
      )}
      </>}
    </div>
  );
}

export function TeacherReviewQueue({
  course,
  reviewedIds,
  markReviewed,
  notes,
  setNote,
}: {
  course: CourseInfo;
  reviewedIds: string[];
  markReviewed: (id: string) => void;
} & TeacherReviewNotes) {
  const [activeStudent, setActiveStudent] = useState<DashboardStudent>();
  const queue = useRef<HTMLDivElement>(null);
  const pending = dashboardStudents.filter((student) => dashboardFlag(student) && !reviewedIds.includes(student.id));
  return (
    <div className="content-wrap" ref={queue} tabIndex={-1} aria-label="งานที่รอตรวจ">
      <PageHead title="งานที่รอตรวจ" description="ทบทวนคะแนนและฟีดแบ็กจากเพื่อน เพื่อช่วยให้นักศึกษาเห็นสิ่งที่ทำได้ดีและสิ่งที่ลองพัฒนาต่อได้">
        <Badge tone="amber">{pending.length} รายการ</Badge>
      </PageHead>
      {pending.length ? (
        <section className="card grid gap-3 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-3 rounded-xl bg-blue-50 p-4">
            <span className="grid size-11 place-items-center rounded-full bg-white text-blue-800"><Icon name="book" size={20} /></span>
            <div>
              <p className="text-sm font-semibold text-blue-800">{course.code} · รอบที่ 3</p>
              <h2>{course.name}</h2>
            </div>
          </div>
          {pending.map((student) => (
            <article key={student.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 p-3.5">
              <Avatar name={student.name} />
              <div className="min-w-0 flex-1">
                <h3>{student.name}</h3>
                <p className="text-sm text-slate-700">{student.team} · ส่วนต่าง {scoreGapLabel(dashboardGap(student))} คะแนน</p>
              </div>
              <Button variant="secondary" className="min-h-11" icon="arrow" onClick={() => setActiveStudent(student)}>เปิดตรวจ</Button>
            </article>
          ))}
        </section>
      ) : <div className="card p-5 text-slate-700">ไม่มีงานที่รอตรวจแล้ว</div>}
      {activeStudent && (
        <StudentReviewDialog
          student={activeStudent}
          close={() => setActiveStudent(undefined)}
          note={notes[activeStudent.id] ?? emptyTeacherReviewNote}
          updateNote={(note) => setNote(activeStudent.id, note)}
          reviewed={reviewedIds.includes(activeStudent.id)}
          markReviewed={() => {
            markReviewed(activeStudent.id);
            setActiveStudent(undefined);
            window.requestAnimationFrame(() => queue.current?.focus());
          }}
        />
      )}
    </div>
  );
}

export function Responses({
  setScreen,
  toast,
  course,
}: {
  setScreen: (screen: Screen) => void;
  toast: (message: string) => void;
  course: CourseInfo;
}) {
  const [tab, setTab] = useState<"summary" | "question" | "individual">("individual");
  const [round, setRound] = useState("รอบที่ 3");
  const [group, setGroup] = useState("ทุกกลุ่ม");
  const [question, setQuestion] = useState("การมีส่วนร่วมกับทีม");
  const [person, setPerson] = useState(0);
  const [publishScore, setPublishScore] = useState(true);
  const [publishFeedback, setPublishFeedback] = useState(false);
  const [confirmExport, setConfirmExport] = useState(false);
  return (
    <div className="content-wrap wide">
      <div className="teacher-course-head">
        <div>
          <span>{course.code} · {course.name}</span>
          <h1>ผลตอบกลับ</h1>
          <p>CATME 5 มิติ + Reflection · ผู้ตอบ 42 คน</p>
        </div>
        <Button variant="secondary" icon="download" onClick={() => setConfirmExport(true)}>
          ส่งออก Excel
        </Button>
      </div>
      <CourseTabs active="ผลลัพธ์" setScreen={setScreen} />
      <div className="response-controls">
        <div className="response-tabs">
          <button className={tab === "summary" ? "active" : ""} onClick={() => setTab("summary")}>
            สรุป
          </button>
          <button className={tab === "question" ? "active" : ""} onClick={() => setTab("question")}>
            คำถาม
          </button>
          <button
            className={tab === "individual" ? "active" : ""}
            onClick={() => setTab("individual")}
          >
            รายบุคคล
          </button>
        </div>
        <label className="filter-select">
          <select value={round} onChange={(event) => setRound(event.target.value)}>
            <option>รอบที่ 1</option>
            <option>รอบที่ 2</option>
            <option>รอบที่ 3</option>
          </select>
        </label>
        <label className="filter-select">
          <select value={group} onChange={(event) => setGroup(event.target.value)}>
            <option>ทุกกลุ่ม</option>
            <option>Team A</option>
            <option>Team B</option>
            <option>Team C</option>
          </select>
        </label>
      </div>
      <div className={`response-layout ${tab === "individual" ? "individual-mode" : ""}`}>
        <main>
          {tab === "summary" && (
            <>
              <div className="response-count card">
                <strong>42</strong>
                <span>
                  ผลตอบกลับใน {round}
                  <small>{group} · ตอบครบ 100%</small>
                </span>
              </div>
              <ClassBoxPlot scope={group === "ทุกกลุ่ม" ? "นักศึกษา 42 คน" : group} />
              <article className="response-question card">
                <div>
                  <span>คำถามเขียนตอบ</span>
                  <h2>จุดแข็งที่คุณชื่นชม</h2>
                </div>
                <div className="text-response-list">
                  {[
                    "รับผิดชอบและส่งงานตรงเวลาเสมอ",
                    "สื่อสารชัดเจน ช่วยให้ทีมเห็นภาพเดียวกัน",
                    "รับฟังความคิดเห็นและช่วยเพื่อนแก้ปัญหา",
                    "เตรียมข้อมูลก่อนประชุมได้ละเอียดมาก",
                  ].map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                </div>
              </article>
            </>
          )}
          {tab === "question" && (
            <>
              <label className="question-picker">
                <span>เลือกคำถาม</span>
                <select value={question} onChange={(event) => setQuestion(event.target.value)}>
                  {dimensions.map((dimension) => (
                    <option key={dimension[0]}>{dimension[0]}</option>
                  ))}
                  <option>จุดแข็งที่คุณชื่นชม</option>
                </select>
              </label>
              {dimensions.some(([label]) => label === question) ? (
                <ClassBoxPlot question={question} scope={group === "ทุกกลุ่ม" ? "42 คำตอบ" : group} />
              ) : (
                <article className="response-question card">
                  <div>
                    <span>คำตอบทั้งหมด · 42 คำตอบ</span>
                    <h2>{question}</h2>
                  </div>
                  <div className="text-response-list">
                    {[
                      "รับผิดชอบและส่งงานตรงเวลาเสมอ",
                      "สื่อสารชัดเจน ช่วยให้ทีมเห็นภาพเดียวกัน",
                      "รับฟังความคิดเห็นและช่วยเพื่อนแก้ปัญหา",
                    ].map((text) => (
                      <p key={text}>{text}</p>
                    ))}
                  </div>
                </article>
              )}
            </>
          )}
          {tab === "individual" && (
            <div className="teacher-person-results">
              <aside className="card result-person-list">
                <h3>ทีมและนักศึกษา</h3>
                {["Team A", "Team B"].map((team, t) => (
                  <div key={team}>
                    <b>{team}</b>
                    {studentRows
                      .filter((student) => student[3] === team)
                      .map((student, i) => (
                        <button
                          className={
                            studentRows[person % studentRows.length][0] === student[0]
                              ? "active"
                              : ""
                          }
                          onClick={() =>
                            setPerson(studentRows.findIndex((item) => item[0] === student[0]))
                          }
                          key={student[0]}
                        >
                          <Avatar name={student[0]} size="sm" />
                          <span>
                            {student[0]}
                            <small>{student[1]}</small>
                          </span>
                          {(i + t) % 3 === 1 && <Icon name="warning" size={15} />}
                        </button>
                      ))}
                  </div>
                ))}
              </aside>
              <section className="person-result-detail">
                <article className="individual-response card">
                  <div className="individual-head">
                    <Button
                      variant="ghost"
                      onClick={() => setPerson((current) => Math.max(0, current - 1))}
                    >
                      ก่อนหน้า
                    </Button>
                    <div>
                      <span>
                        นักศึกษา {person + 1} จาก {studentRows.length}
                      </span>
                      <h2>{studentRows[person % studentRows.length][0]}</h2>
                      <small>{studentRows[person % studentRows.length][3]}</small>
                    </div>
                    <Button
                      variant="secondary"
                      onClick={() => setPerson((current) => (current + 1) % studentRows.length)}
                    >
                      ถัดไป
                    </Button>
                  </div>
                </article>
                <article className="card dimension-change">
                  <h3>คะแนนเฉลี่ยที่ได้รับรายมิติ</h3>
                  {dimensions.map((dimension, i) => (
                    <div key={dimension[0]}>
                      <span>{dimension[0]}</span>
                      <b>{[4.5, 4.2, 3.8, 4.7, 4.3][i]}</b>
                      <em className={i === 2 ? "down" : i === 4 ? "same" : "up"}>
                        {i === 2 ? "▼ 0.2" : i === 4 ? "คงที่" : "▲ 0.3"}
                      </em>
                    </div>
                  ))}
                </article>
                <article className="card anonymous-scores">
                  <h3>คะแนนที่ได้รับ</h3>
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>ผู้ประเมิน</th>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <th key={n}>ข้อ {n}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {["ตัวเอง", "ผู้ประเมิน 1", "ผู้ประเมิน 2", "ผู้ประเมิน 3"].map((reviewer, i) => (
                          <tr className={i === 0 ? "self" : ""} key={reviewer}>
                            <td>{reviewer}</td>
                            {[4, 5, 4, 3, 5].map((score, j) => (
                              <td key={j}>{Math.max(1, score - (i % 2))}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p>
                    <Icon name="shield" size={15} />
                    ลำดับผู้ประเมินถูกสุ่มและไม่ผูกกับตัวบุคคล
                  </p>
                </article>
                <article className="card anonymous-comments">
                  <h3>ความเห็นทั้งหมด</h3>
                  {["ตัวเอง", "เพื่อนคนที่ 1", "เพื่อนคนที่ 2"].map((label, i) => (
                    <div key={label}>
                      <Badge tone={i === 0 ? "blue" : "gray"}>{label}</Badge>
                      <p>
                        {i === 0
                          ? "ฉันมีความรับผิดชอบและพยายามช่วยทีมให้เสร็จตามกำหนด"
                          : "รับผิดชอบงานดีและช่วยตรวจรายละเอียดให้ทีมเสมอ"}
                      </p>
                    </div>
                  ))}
                  <textarea placeholder="เขียนฟีดแบ็กจากอาจารย์..."></textarea>
                  <div className="drawer-publish">
                    <span>
                      <b>เผยแพร่ผลให้นักศึกษาคนนี้</b>
                      <small>คะแนนและความเห็นแบบไม่ระบุชื่อ</small>
                    </span>
                    <Toggle on={publishScore} setOn={setPublishScore} />
                  </div>
                </article>
              </section>
            </div>
          )}
        </main>
        {tab !== "individual" && (
          <aside className="card response-publish">
            <h3>เผยแพร่ผลให้นักศึกษา</h3>
            <p>เลือกข้อมูลที่นักศึกษาจะเห็น</p>
            <div>
              <span>
                <b>คะแนน</b>
                <small>คะแนนเฉลี่ยแต่ละมิติ</small>
              </span>
              <Toggle on={publishScore} setOn={setPublishScore} />
            </div>
            <div>
              <span>
                <b>ฟีดแบ็ก</b>
                <small>ข้อความแบบไม่ระบุตัวตน</small>
              </span>
              <Toggle on={publishFeedback} setOn={setPublishFeedback} />
            </div>
            <Button className="full" onClick={() => toast("อัปเดตการเผยแพร่ผลแล้ว")}>
              บันทึกการเผยแพร่
            </Button>
          </aside>
        )}
      </div>
      {confirmExport && (
        <ActionConfirm
          title="ส่งออกผลตอบกลับ?"
          description={`ส่งออกข้อมูล ${round} · ${group} เป็นไฟล์ Excel`}
          confirmLabel="ส่งออก Excel"
          close={() => setConfirmExport(false)}
          confirm={() => {
            setConfirmExport(false);
            toast("ส่งออกผลตอบกลับแล้ว");
          }}
        />
      )}
    </div>
  );
}

export function StudentDetail({
  setScreen,
  toast,
}: {
  setScreen: (s: Screen) => void;
  toast: (s: string) => void;
}) {
  const [published, setPublished] = useState(false);
  return (
    <div className="content-wrap wide">
      <div className="breadcrumb">
        <button onClick={() => setScreen("teacher-dashboard")}>ภาพรวม</button>
        <Icon name="chevron" size={14} />
        <b>รายละเอียดนักศึกษา</b>
      </div>
      <div className="student-profile-head">
        <Avatar name="ชยพล วงศ์ดี" color="purple" size="lg" />
        <div>
          <h1>ชยพล วงศ์ดี</h1>
          <p>650610235 · Team A · รอบที่ 3</p>
        </div>
        <Badge tone="amber">สัญญาณที่ควรดู</Badge>
        <Button variant="secondary" onClick={() => setScreen("teacher-dashboard")}>
          กลับหน้าภาพรวม
        </Button>
      </div>
      <div className="privacy-admin">
        <Icon name="shield" />
        <p>
          <b>ข้อมูลผู้ประเมินเป็นความลับ</b>
          <span>อาจารย์เห็นคำตอบแบบไม่ระบุชื่อ และลำดับผู้ประเมินจะถูกสุ่มใหม่ทุกครั้ง</span>
        </p>
      </div>
      <section className="card detail-table">
        <div className="section-title">
          <div>
            <h2>คะแนนที่ได้รับ</h2>
            <p>แถวคือผู้ประเมิน · คอลัมน์คือมิติการประเมิน</p>
          </div>
          <Badge tone="blue">เฉลี่ยจากเพื่อน 3.2</Badge>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>ผู้ประเมิน</th>
                <th>การมีส่วนร่วม</th>
                <th>คุณภาพงาน</th>
                <th>การสื่อสาร</th>
                <th>ความรับผิดชอบ</th>
                <th>สนับสนุนทีม</th>
                <th>เฉลี่ย</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["ตัวเอง", "5", "5", "4", "5", "5", "4.8"],
                ["ผู้ประเมิน 1", "3", "4", "3", "3", "3", "3.2"],
                ["ผู้ประเมิน 2", "3", "3", "3", "4", "3", "3.2"],
                ["ผู้ประเมิน 3", "4", "3", "3", "3", "3", "3.2"],
              ].map((r, i) => (
                <tr key={r[0]}>
                  <td>
                    <b>{r[0]}</b>
                    {i === 0 && <small> ตัวเอง</small>}
                  </td>
                  {r.slice(1).map((v, j) => (
                    <td key={j}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="meaning-strip">
          <b>ความหมายมิติ:</b> 1 การมีส่วนร่วม · 2 คุณภาพงาน · 3 การสื่อสาร · 4 ความรับผิดชอบ · 5 การสนับสนุนทีม
        </div>
      </section>
      <div className="detail-columns">
        <section className="card written-feedback">
          <h2>ข้อความที่ได้รับ</h2>
          {[
            ["จุดแข็ง", "ช่วยตรวจรายละเอียดงานได้ดี และมักพบข้อผิดพลาดก่อนส่ง"],
            ["สิ่งที่อยากให้ปรับ", "อยากให้แจ้งทีมเร็วขึ้นเมื่อทำงานไม่ทัน เพื่อจะได้ช่วยกันวางแผนใหม่"],
            ["สิ่งที่อยากให้ปรับ", "ลองรับฟังความเห็นของสมาชิกคนอื่นให้จบก่อนสรุปแนวทาง"],
          ].map((f, i) => (
            <article key={i}>
              <Badge tone={i === 0 ? "green" : "amber"}>{f[0]}</Badge>
              <p>{f[1]}</p>
              <span>
                {i === 0 ? "ตัวเอง" : `เพื่อนคนที่ ${i}`} · <b>ไม่ระบุชื่อผู้เขียน</b>
              </span>
            </article>
          ))}
        </section>
        <aside className="card teacher-editor">
          <h2>ฟีดแบ็กจากอาจารย์</h2>
          <textarea defaultValue="คุณมีมาตรฐานงานที่ดีและใส่ใจรายละเอียด ลองสื่อสารกับทีมให้เร็วขึ้นเมื่อพบอุปสรรค และเปิดพื้นที่ให้เพื่อนมีส่วนร่วมในการตัดสินใจมากขึ้น" />
          <span>173/500</span>
          <div className="publish-toggle">
            <p>
              <b>เผยแพร่ให้นักศึกษาคนนี้ดู</b>
              <small>นักศึกษาจะเห็นข้อความนี้พร้อมผลของตนเอง</small>
            </p>
            <Toggle on={published} setOn={setPublished} />
          </div>
          <Button className="full" onClick={() => toast("บันทึกฟีดแบ็กอาจารย์แล้ว")}>
            บันทึกฟีดแบ็ก
          </Button>
        </aside>
      </div>
    </div>
  );
}

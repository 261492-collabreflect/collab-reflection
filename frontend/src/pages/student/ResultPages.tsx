import { type ResultCourse, courses } from "../../data/courses";
import { studentResultRecords, studentResultAverage } from "../../data/results";
import { PageHead, Badge, Button, Avatar } from "../../components/ui/index";
import { ResultFeedbackPreview, CourseResultHeader, StudentResultTabs } from "../../features/results/components";
import { Icon } from "../../components/ui/Icon";
import { type Screen } from "../../types/index";
import { useState } from "react";
import { reviewMembers } from "../../data/homework";
import { dimensions } from "../../data/assessment";

export function StudentResultsOverview({ openResult }: { openResult: (course: ResultCourse) => void }) {
  const publishedCount = courses.filter((course) => studentResultRecords.some((record) => record.code === course.code)).length;
  return (
    <div className="content-wrap wide">
      <PageHead title="ผลลัพธ์" description="อ่านคะแนนและสรุปฟีดแบ็กจากเพื่อนของแต่ละวิชาได้ในหน้าเดียว">
        <Badge tone="blue">เผยแพร่แล้ว {publishedCount} จาก {courses.length} วิชา</Badge>
      </PageHead>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,19rem),1fr))] gap-4">
        {courses.map((course) => {
          const record = studentResultRecords.find((result) => result.code === course.code);
          return (
            <article className="card flex min-w-0 flex-col gap-4 p-4 sm:p-5" key={course.code}>
              <header>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-blue-800">{course.code} · {course.group}</p>
                  <Badge tone={record ? "green" : "gray"}>{record ? "เผยแพร่แล้ว" : "รอเผยแพร่"}</Badge>
                </div>
                <h2>{course.title}</h2>
              </header>
              {record ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-blue-50 px-3.5 py-3">
                    <div className="text-sm text-slate-700">
                      <p className="font-medium text-blue-950">คะแนนเฉลี่ยจากเพื่อน</p>
                      <p>รอบที่ {record.round} · {record.published}</p>
                    </div>
                    <p className="shrink-0 text-2xl font-semibold text-blue-800">
                      {studentResultAverage(record).toFixed(1)} <span className="text-sm font-medium">/ 5</span>
                    </p>
                  </div>
                  <ResultFeedbackPreview record={record} />
                </>
              ) : (
                <div className="grid content-start gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-700">
                  <p className="flex items-center gap-2 font-semibold text-slate-900">
                    <Icon name="lock" size={16} /> ยังไม่มีฟีดแบ็ก
                  </p>
                  <p>คะแนนและสรุปความคิดเห็นจะแสดงเมื่ออาจารย์เผยแพร่ผล</p>
                </div>
              )}
              <div className="mt-auto border-t border-slate-200 pt-3">
                <Button variant="secondary" icon="arrow" className="min-h-11 w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700" onClick={() => openResult(course)}>
                  {record ? "ดูผลลัพธ์รายวิชา" : "ดูสถานะผลลัพธ์"}
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function MyReview({ setScreen, course }: { setScreen: (screen: Screen) => void; course: ResultCourse }) {
  const [round, setRound] = useState("รอบที่ 2");
  const open = round === "รอบที่ 3";
  if (course.code !== courses[0].code)
    return (
      <div className="content-wrap">
        <CourseResultHeader course={course} setScreen={setScreen} />
        <StudentResultTabs active="given" setScreen={setScreen} />
        <div className="card p-5 text-slate-700">ยังไม่มีรายละเอียดคำตอบที่คุณส่งสำหรับวิชานี้ในโหมดทดลอง</div>
      </div>
    );
  return (
    <div className="content-wrap">
      <CourseResultHeader
        course={course}
        setScreen={setScreen}
        round={Number(round.replace("รอบที่ ", ""))}
      />
      <div className="result-page-head">
        <div>
          <h2>แบบประเมินที่ฉันส่ง</h2>
          <p>คะแนนและข้อความที่คุณให้สมาชิกในทีม</p>
        </div>
        <label className="filter-select">
          <Icon name="calendar" size={17} />
          <select value={round} onChange={(event) => setRound(event.target.value)}>
            <option>รอบที่ 1</option>
            <option>รอบที่ 2</option>
            <option>รอบที่ 3</option>
          </select>
        </label>
      </div>
      <StudentResultTabs active="given" setScreen={setScreen} />
      <div className="readonly-note">
        <Icon name={open ? "edit" : "lock"} />
        <div>
          <b>{open ? "รอบนี้ยังเปิดรับคำตอบ" : "รอบนี้ปิดแล้ว ผลยังไม่เผยแพร่"}</b>
          <span>
            {open ? "คุณยังแก้ไขคำตอบได้จนถึง 29 ก.ย. เวลา 23:59 น." : "คำตอบถูกบันทึกและไม่สามารถแก้ไขได้"}
          </span>
        </div>
        {open && (
          <Button onClick={() => setScreen("review")} icon="edit">
            แก้ไขคำตอบ
          </Button>
        )}
      </div>
      <div className="my-review-list">
        {reviewMembers.slice(1).map((member, i) => (
          <article className="card" key={member}>
            <div className="my-review-person">
              <Avatar name={member} color={["purple", "green", "orange"][i]} size="md" />
              <div>
                <h2>{member}</h2>
                <span>Team Orbit</span>
              </div>
              <Badge tone="blue">คะแนนเฉลี่ย {["4.2", "4.5", "3.8"][i]}</Badge>
            </div>
            <div className="given-scores">
              {dimensions.map((dimension, j) => (
                <div key={dimension[0]}>
                  <span>{dimension[0]}</span>
                  <b>{[4, 5, 4, 4, 4][(j + i) % 5]}/5</b>
                </div>
              ))}
            </div>
            <div className="given-comments">
              <div>
                <b>จุดแข็งที่คุณเขียน</b>
                <p>
                  {
                    [
                      "รับผิดชอบงานดีและช่วยตรวจรายละเอียดให้ทีมเสมอ",
                      "สื่อสารชัดเจนและช่วยให้ทีมเข้าใจงานตรงกัน",
                      "มีไอเดียสร้างสรรค์และรับฟังเพื่อน",
                    ][i]
                  }
                </p>
              </div>
              <div>
                <b>สิ่งที่อยากให้ปรับ</b>
                <p>
                  {
                    [
                      "ลองเปิดโอกาสให้เพื่อนเสนอแนวคิดก่อนสรุป",
                      "แจ้งความคืบหน้าให้ทีมบ่อยขึ้น",
                      "วางแผนเวลาล่วงหน้าเพื่อส่งงานได้สม่ำเสมอ",
                    ][i]
                  }
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function Results({ setScreen, course }: { setScreen: (screen: Screen) => void; course: ResultCourse }) {
  const latest = studentResultRecords.find((result) => result.code === course.code);
  const [round, setRound] = useState(String(latest?.round ?? 1));
  const result = latest?.round === Number(round) ? latest : undefined;
  const average = result ? studentResultAverage(result) : 0;
  const difference = result ? average - result.teamAverage : 0;
  return (
    <div className="content-wrap">
      <CourseResultHeader course={course} setScreen={setScreen} round={Number(round)} />
      <div className="result-page-head">
        <div>
          <h2>ผลลัพธ์ของฉัน</h2>
          <p>ผลที่เพื่อนประเมินคุณแบบไม่ระบุชื่อ</p>
        </div>
        <label className="filter-select">
          <Icon name="calendar" size={17} />
          <select aria-label="เลือกรอบประเมิน" value={round} onChange={(event) => setRound(event.target.value)}>
            {(course.code === courses[2].code ? [1] : [1, 2, 3]).map((value) => (
              <option key={value} value={value}>รอบที่ {value}</option>
            ))}
          </select>
        </label>
      </div>
      <StudentResultTabs active="received" setScreen={setScreen} />
      {!result ? (
        <div className="result-empty card">
          <div>
            <Icon name="lock" size={28} />
          </div>
          <h2>ผลลัพธ์รอบนี้ยังไม่เปิดเผย</h2>
          <p>อาจารย์จะแจ้งให้ทราบเมื่อคะแนนและฟีดแบ็กพร้อมให้ดู</p>
          <Button variant="secondary" onClick={() => setScreen("student-results")}>
            กลับไปผลลัพธ์ทุกวิชา
          </Button>
        </div>
      ) : (
        <>
          <div className="result-grid">
            <section className="card result-chart">
              <div className="section-title">
                <div>
                  <h2>ภาพรวมคะแนน</h2>
                  <p>เปรียบเทียบคะแนนจากเพื่อนกับการประเมินตนเอง</p>
                </div>
                <div className="legend">
                  <span>
                    <i></i>เพื่อน
                  </span>
                  <span>
                    <i></i>ตนเอง
                  </span>
                </div>
              </div>
              {dimensions.map(([label], index) => (
                <div className="bar-row" key={label}>
                  <span>{label}</span>
                  <div>
                    <i style={{ width: `${result.peer[index] * 20}%` }}></i>
                    <em style={{ left: `${result.self[index] * 20}%` }}></em>
                  </div>
                  <b>{result.peer[index].toFixed(1)}</b>
                </div>
              ))}
              <div className="scale">
                <span>0</span>
                <span>1</span>
                <span>2</span>
                <span>3</span>
                <span>4</span>
                <span>5</span>
              </div>
            </section>
            <aside className="card score-overview">
              <span>คะแนนเฉลี่ยจากเพื่อน</span>
              <strong>
                {average.toFixed(1)}<small>/ 5.0</small>
              </strong>
              <div>
                เทียบค่าเฉลี่ยของทีม <b>{difference > 0 ? "+" : ""}{difference.toFixed(1)}</b>
              </div>
              <p>
                <Icon name="spark" />
                คะแนนสูงสุด: {dimensions[result.peer.indexOf(Math.max(...result.peer))][0]}
              </p>
              <div className="result-details">
                <span>
                  <b>วิชา</b>{course.code}
                </span>
                <span>
                  <b>กลุ่ม</b>{course.group}
                </span>
                <span>
                  <b>รอบ</b>รอบที่ {result.round}
                </span>
                <span>
                  <b>เผยแพร่เมื่อ</b>{result.published}
                </span>
                <span>
                  <b>เพื่อนที่ประเมิน</b>{result.reviewers} คน
                </span>
              </div>
              <div className="result-privacy">
                <Icon name="shield" size={18} />
                <span>สรุปความเห็นจากเพื่อนแบบไม่ระบุชื่อ</span>
              </div>
            </aside>
          </div>
          <div className="feedback-columns">
            <section>
              <h2>จุดแข็งที่เพื่อนชื่นชม</h2>
              <article className="feedback-card feedback-summary positive">
                <Icon name="spark" />
                <p>{result.strength}</p>
                <span>สรุปจากความคิดเห็นของเพื่อน {result.reviewers} คน · ไม่ระบุชื่อ</span>
              </article>
            </section>
            <section>
              <h2>โอกาสในการพัฒนา</h2>
              <article className="feedback-card feedback-summary improve">
                <Icon name="chart" />
                <p>{result.improvement}</p>
                <span>สรุปจากความคิดเห็นของเพื่อน {result.reviewers} คน · ไม่ระบุชื่อ</span>
              </article>
            </section>
          </div>
          {result.feedback && <section className="teacher-feedback">
            <div className="teacher-badge">
              <Icon name="user" />
            </div>
            <div>
              <span>ฟีดแบ็กจากอาจารย์</span>
              <h3>{result.instructor}</h3>
              <p>{result.feedback}</p>
            </div>
          </section>}
        </>
      )}
    </div>
  );
}

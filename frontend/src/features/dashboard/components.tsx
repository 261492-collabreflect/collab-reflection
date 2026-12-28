import { type DashboardStudent, dashboardAverage, dashboardFlag, type TeacherReviewNote, scoreGapLabel, dashboardGap } from "../../data/students";
import { Avatar, Button, Badge } from "../../components/ui/index";
import { dimensions } from "../../data/assessment";
import { Icon } from "../../components/ui/Icon";
import { useRef, useId, useEffect, useState } from "react";

export function StudentSummaryCard({
  student,
  openDetail,
}: {
  student: DashboardStudent;
  openDetail: () => void;
}) {
  return (
    <section className="card individual-summary-card">
      <div className="individual-summary-head">
        <Avatar name={student.name} size="lg" />
        <div>
          <span>{student.team}</span>
          <h2>{student.name}</h2>
          <p>
            {student.id} · คะแนนเฉลี่ยจากเพื่อน <b>{student.peer.toFixed(1)}</b>
          </p>
        </div>
        <Button variant="secondary" onClick={openDetail}>
          ดูรายละเอียด
        </Button>
      </div>
      <div className="individual-metrics">
        {dimensions.map((dimension, i) => {
          const score = dashboardAverage(student.peerScores.map((review) => review[i]));
          return (
          <div key={dimension[0]}>
            <span>{dimension[0]}</span>
            <div>
              <i style={{ width: `${score * 20}%` }}></i>
              {student.submitted && <em style={{ left: `${student.selfScores[i] * 20}%` }}></em>}
            </div>
            <b>{score.toFixed(1)}</b>
          </div>
          );
        })}
      </div>
      <div className="individual-signal">
        <Icon name="warning" />
        <div>
          <b>{!student.submitted ? "ยังไม่ได้ส่งแบบประเมิน" : dashboardFlag(student) ? "สัญญาณที่ควรดู" : "ไม่พบสัญญาณที่ควรดู"}</b>
          <span>
            {!student.submitted ? "มีคะแนนจากเพื่อน แต่ยังไม่มีคะแนนตนเองให้เปรียบเทียบ" : !dashboardFlag(student) ? "คะแนนตนเองและคะแนนจากเพื่อนไม่ต่างกันมาก" : student.self > student.peer
              ? "ให้คะแนนตนเองสูงกว่าคะแนนจากเพื่อน"
              : "คะแนนจากเพื่อนสูงกว่าการประเมินตนเอง"}
          </span>
        </div>
      </div>
    </section>
  );
}

export function StudentReviewDialog({
  student,
  close,
  previous,
  next,
  note,
  updateNote,
  reviewed,
  markReviewed,
}: {
  student: DashboardStudent;
  close: () => void;
  previous?: () => void;
  next?: () => void;
  note: TeacherReviewNote;
  updateNote: (note: TeacherReviewNote) => void;
  reviewed: boolean;
  markReviewed?: () => void;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const title = useId();
  const description = useId();
  useEffect(() => {
    const dialog = modal.current;
    if (!dialog) return;
    const opener = document.activeElement;
    dialog.showModal();
    closeButton.current?.focus();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);
  const scores = [
    ["ตนเอง", student.submitted ? student.self.toFixed(1) : "–"],
    ["จากเพื่อน", student.peer.toFixed(1)],
    ["ส่วนต่าง", student.submitted ? scoreGapLabel(dashboardGap(student)) : "–"],
  ];
  return (
    <dialog
      ref={modal}
      className="teacher-review-dialog"
      aria-labelledby={title}
      aria-describedby={description}
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
    >
      <div className="flex max-h-[inherit] min-h-0 flex-col">
        <header className="flex shrink-0 items-start gap-3 border-b border-blue-100 bg-blue-50 px-4 py-4 sm:px-6">
          <Avatar name={student.name} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-blue-800">ทบทวนผลประเมิน</p>
            <h2 id={title} aria-live="polite">{student.name}</h2>
            <p id={description} className="text-sm text-slate-700">{student.id} · {student.team}</p>
          </div>
          <button ref={closeButton} type="button" className="grid size-11 shrink-0 place-items-center rounded-full text-slate-700 hover:bg-blue-100" aria-label="ปิดหน้าตรวจผลประเมิน" onClick={close}>
            <Icon name="x" />
          </button>
        </header>
        <div ref={body} className="grid min-h-0 gap-5 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
          <section className="grid gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3>ภาพรวมคะแนน</h3>
              <Badge tone={reviewed ? "green" : dashboardFlag(student) ? "amber" : "gray"}>
                {reviewed ? "ตรวจแล้ว" : dashboardFlag(student) ? "รอทบทวน" : student.submitted ? "ไม่มีสัญญาณที่ต้องทบทวน" : "ยังไม่ส่งแบบประเมิน"}
              </Badge>
            </div>
            <dl className="grid grid-cols-3 gap-2">
              {scores.map(([label, score]) => (
                <div key={label} className="rounded-xl bg-blue-50 px-2 py-2.5 text-center">
                  <dt className="text-sm text-slate-700">{label}</dt>
                  <dd className="text-xl font-semibold text-blue-900">{score}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="grid gap-2">
            <h3>ฟีดแบ็กจากเพื่อน</h3>
            <p className="text-sm text-slate-700">สรุปความคิดเห็นโดยไม่ระบุชื่อผู้ประเมิน</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl bg-emerald-50 p-3.5 text-sm leading-relaxed text-emerald-950">
                <p className="mb-1 flex items-center gap-2 font-semibold"><Icon name="spark" size={16} /> จุดแข็งที่เพื่อนเห็น</p>
                <p>{student.feedback[0]}</p>
              </div>
              <div className="rounded-xl bg-amber-50 p-3.5 text-sm leading-relaxed text-amber-950">
                <p className="mb-1 flex items-center gap-2 font-semibold"><Icon name="chart" size={16} /> สิ่งที่ลองพัฒนาต่อได้</p>
                <p>{student.feedback[1]}</p>
              </div>
            </div>
          </section>
          <section className="grid gap-2">
            <h3>คะแนนแต่ละข้อ</h3>
            <table className="w-full table-fixed overflow-hidden rounded-xl text-center text-sm">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th scope="col" className="w-[30%] px-2 py-2 text-left">ผู้ประเมิน</th>
                  {[1, 2, 3, 4, 5].map((n) => <th scope="col" className="px-0.5 py-2" key={n}>ข้อ {n}</th>)}
                </tr>
              </thead>
              <tbody>
                {["ตนเอง", "เพื่อน 1", "เพื่อน 2", "เพื่อน 3"].map((person, i) => (
                  <tr className="border-b border-slate-100" key={person}>
                    <th scope="row" className="px-2 py-2 text-left font-medium">{person}</th>
                    {(i === 0 ? student.selfScores : student.peerScores[i - 1]).map((score, j) => (
                      <td key={j}>{i === 0 && !student.submitted ? "–" : score}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section className="grid gap-2">
            <label className="grid gap-2">
              <span className="text-base font-semibold">ฟีดแบ็กจากอาจารย์</span>
              <textarea className="min-h-24 w-full resize-y rounded-xl border border-slate-300 p-3 text-sm" value={note.feedback} onChange={(event) => updateNote({ ...note, feedback: event.target.value })} placeholder="ชวนให้นักศึกษาลองทำอะไรต่อได้บ้าง?" />
            </label>
            <label className="flex min-h-11 flex-wrap items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" className="size-5 accent-blue-700" checked={note.published} onChange={(event) => updateNote({ ...note, published: event.target.checked })} />
              ทดลองตั้งค่าเผยแพร่ผลให้นักศึกษาคนนี้
            </label>
            <p className="text-sm text-slate-700">ฟีดแบ็กและการตั้งค่าเก็บไว้ระหว่างใช้งานต้นแบบเท่านั้น</p>
          </section>
        </div>
        <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-blue-100 bg-white px-4 py-3 sm:px-6">
          {previous && <Button variant="secondary" className="min-h-11" onClick={() => { previous(); body.current?.scrollTo(0, 0); }}>ก่อนหน้า</Button>}
          {next && <Button variant="secondary" className="min-h-11" onClick={() => { next(); body.current?.scrollTo(0, 0); }}>ถัดไป</Button>}
          {!markReviewed && <Button variant="secondary" className="min-h-11" onClick={close}>ปิด</Button>}
          {markReviewed && <Button className="min-h-11" icon="check" onClick={markReviewed}>ทำเครื่องหมายว่าตรวจแล้ว</Button>}
        </footer>
      </div>
    </dialog>
  );
}

export function ClassBoxPlot({ scope = "นักศึกษาทั้งวิชา", question }: { scope?: string; question?: string }) {
  const allRows = [
    ["การมีส่วนร่วมกับทีม", 2.4, 3.6, 4.2, 4.7, 5.0, 4.16],
    ["คุณภาพของงาน", 2.1, 3.4, 4.0, 4.6, 5.0, 4.02],
    ["การสื่อสาร", 1.8, 3.2, 3.9, 4.5, 5.0, 3.88],
    ["ความรับผิดชอบ", 2.7, 3.8, 4.4, 4.8, 5.0, 4.31],
    ["การสนับสนุนทีม", 2.3, 3.5, 4.1, 4.6, 5.0, 4.08],
  ] as const;
  const rows = question ? allRows.filter(([label]) => label === question) : allRows;
  const position = (score: number) => `${((score - 1) / 4) * 100}%`;
  return (
    <section className="card box-plot-card">
      <div className="section-title">
        <div>
          <h2>{question ?? "การกระจายคะแนนทั้งคลาส"}</h2>
          <p>
            Box Plot แสดงค่าต่ำสุด ควอไทล์ มัธยฐาน และค่าสูงสุด
            {question ? "ของคำตอบทั้งคลาส" : "ในแต่ละมิติ"}
          </p>
        </div>
        <Badge tone="blue">{scope}</Badge>
      </div>
      <div className="box-plot-scale" aria-hidden="true">
        <span></span>
        <div>
          {[1, 2, 3, 4, 5].map((score) => (
            <b key={score}>{score}</b>
          ))}
        </div>
        <span></span>
      </div>
      <div className="box-plot">
        {rows.map(([label, min, q1, median, q3, max, average]) => (
          <div className="box-plot-row" key={label}>
            <b>{label}</b>
            <div
              className="box-plot-track"
              role="img"
              aria-label={`${label}: ต่ำสุด ${min}, ควอไทล์หนึ่ง ${q1}, มัธยฐาน ${median}, ควอไทล์สาม ${q3}, สูงสุด ${max}`}
            >
              <i
                className="box-whisker"
                style={{
                  left: position(min),
                  width: `calc(${position(max)} - ${position(min)})`,
                }}
              ></i>
              <i className="box-cap" style={{ left: position(min) }}></i>
              <i className="box-cap" style={{ left: position(max) }}></i>
              <i
                className="box-quartile"
                style={{
                  left: position(q1),
                  width: `calc(${position(q3)} - ${position(q1)})`,
                }}
              ></i>
              <i className="box-median" style={{ left: position(median) }}></i>
              <i className="box-average" style={{ left: position(average) }}></i>
            </div>
            <strong>{average.toFixed(2)}</strong>
          </div>
        ))}
      </div>
      <div className="box-plot-legend">
        <span>
          <i className="legend-box"></i>ช่วง 50% กลาง
        </span>
        <span>
          <i className="legend-line"></i>มัธยฐาน
        </span>
        <span>
          <i className="legend-dot"></i>ค่าเฉลี่ย
        </span>
      </div>
    </section>
  );
}

export function RoundBoxPlot({ students }: { students: DashboardStudent[] }) {
  const rows = [0, 1, 2].map((round) => {
    const values = students.map((student) => student.history[round]).sort((a, b) => a - b);
    const quantile = (p: number) => {
      const index = (values.length - 1) * p;
      const low = Math.floor(index);
      return values[low] + (values[Math.ceil(index)] - values[low]) * (index - low);
    };
    return [`รอบ ${round + 1}`, quantile(0), quantile(0.25), quantile(0.5), quantile(0.75), quantile(1), dashboardAverage(values)] as const;
  });
  const position = (score: number) => `${((score - 1) / 4) * 100}%`;
  return (
    <>
      <div className="box-plot-scale" aria-hidden="true">
        <span></span>
        <div>
          {[1, 2, 3, 4, 5].map((score) => (
            <b key={score}>{score}</b>
          ))}
        </div>
        <span></span>
      </div>
      <div className="box-plot round-box-plot">
        {rows.map(([label, min, q1, median, q3, max, average]) => (
          <div className="box-plot-row" key={label}>
            <b>{label}</b>
            <div
              className="box-plot-track"
              role="img"
              aria-label={`${label}: ต่ำสุด ${min.toFixed(2)}, ควอไทล์หนึ่ง ${q1.toFixed(2)}, มัธยฐาน ${median.toFixed(2)}, ควอไทล์สาม ${q3.toFixed(2)}, สูงสุด ${max.toFixed(2)}`}
            >
              <i
                className="box-whisker"
                style={{
                  left: position(min),
                  width: `calc(${position(max)} - ${position(min)})`,
                }}
              ></i>
              <i className="box-cap" style={{ left: position(min) }}></i>
              <i className="box-cap" style={{ left: position(max) }}></i>
              <i
                className="box-quartile"
                style={{
                  left: position(q1),
                  width: `calc(${position(q3)} - ${position(q1)})`,
                }}
              ></i>
              <i className="box-median" style={{ left: position(median) }}></i>
              <i className="box-average" style={{ left: position(average) }}></i>
            </div>
            <strong>{average.toFixed(2)}</strong>
          </div>
        ))}
      </div>
      <div className="box-plot-legend">
        <span>
          <i className="legend-box"></i>ช่วง 50% กลาง
        </span>
        <span>
          <i className="legend-line"></i>มัธยฐาน
        </span>
        <span>
          <i className="legend-dot"></i>ค่าเฉลี่ย
        </span>
      </div>
    </>
  );
}

export function RoundModal({ close, created }: { close: () => void; created: () => void }) {
  const [start, setStart] = useState("2025-10-06T09:00");
  const [count, setCount] = useState(4);
  const [frequency, setFrequency] = useState("14");
  const [days, setDays] = useState(7);
  const gap = Number(frequency) || 14;
  const formatDate = (date: Date) =>
    date.toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "2-digit" });
  return (
    <div className="modal-overlay" onClick={close}>
      <div className="round-modal" onClick={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div className="round-modal-icon">
              <Icon name="calendar" />
            </div>
            <span>
              <h2>ตั้งค่ารอบประเมิน</h2>
              <p>กำหนดช่วงเวลา จำนวนรอบ และความถี่</p>
            </span>
          </div>
          <button onClick={close}>
            <Icon name="x" />
          </button>
        </div>
        <div className="round-modal-body">
          <div className="form-grid">
            <label className="field">
              <span>เปิดรอบแรก</span>
              <div>
                <Icon name="calendar" size={17} />
                <input
                  type="datetime-local"
                  value={start}
                  onChange={(event) => setStart(event.target.value)}
                />
              </div>
            </label>
            <label className="field">
              <span>จำนวนรอบ</span>
              <div>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={count}
                  onChange={(event) => setCount(Math.max(1, Number(event.target.value)))}
                />
              </div>
            </label>
            <label className="field">
              <span>ความถี่</span>
              <div>
                <select value={frequency} onChange={(event) => setFrequency(event.target.value)}>
                  <option value="7">ทุกสัปดาห์</option>
                  <option value="14">ทุก 2 สัปดาห์</option>
                  <option value="30">ทุกเดือน</option>
                  <option value="custom">กำหนดเอง</option>
                </select>
              </div>
            </label>
            <label className="field">
              <span>เปิดรับรอบละ (วัน)</span>
              <div>
                <input
                  type="number"
                  min="1"
                  value={days}
                  onChange={(event) => setDays(Math.max(1, Number(event.target.value)))}
                />
              </div>
              <small>ปิดรับ 23:59 ของวันสุดท้าย</small>
            </label>
          </div>
          <div className="rubric-standard">
            <Icon name="info" size={18} />
            ทุกรอบใช้รูบริกมาตรฐาน 5 มิติ สเกลคะแนน 1–5 และคำถามเขียนตอบ 2 ข้อ
          </div>
          <div className="preview-head">
            <h3>ตารางรอบที่จะสร้าง</h3>
            <Badge tone="blue">{count} รอบ</Badge>
          </div>
          <div className="round-preview">
            {Array.from({ length: count }, (_, i) => i + 1).map((n, i) => {
              const open = new Date(start);
              open.setDate(open.getDate() + i * gap);
              const closeDate = new Date(open);
              closeDate.setDate(closeDate.getDate() + days - 1);
              return (
                <div key={n}>
                  <span>{n}</span>
                  <div>
                    <b>รอบที่ {n}</b>
                    <small>
                      {formatDate(open)} ·{" "}
                      {open.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}
                    </small>
                  </div>
                  <Icon name="arrow" size={16} />
                  <small>{formatDate(closeDate)} · 23:59</small>
                </div>
              );
            })}
          </div>
          <div className="modal-notice">
            <Icon name="info" />
            <p>
              <b>แก้ไขแต่ละรอบภายหลังได้</b>
              <span>คุณสามารถปรับเวลาและการเผยแพร่ผลแยกในแต่ละรอบ</span>
            </p>
          </div>
        </div>
        <div className="modal-actions">
          <Button variant="secondary" onClick={close}>
            ยกเลิก
          </Button>
          <Button onClick={created}>สร้าง {count} รอบ</Button>
        </div>
      </div>
    </div>
  );
}

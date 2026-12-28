import { type Screen } from "../../types/index";
import { type StudentHomework, type ReviewDraft, isHomeworkClosed, homeworkDate } from "../../data/homework";
import { StudentCourseHeader } from "../../features/course/components";
import { PageHead, Badge, Button } from "../../components/ui/index";
import { type IconName, Icon } from "../../components/ui/Icon";

export function StudentTasks({
  setScreen,
  tasks,
  submitted,
  drafts,
  openTask,
  allCourses = false,
}: {
  setScreen: (screen: Screen) => void;
  tasks: StudentHomework[];
  submitted: string[];
  drafts: Record<string, ReviewDraft>;
  openTask: (task: StudentHomework) => void;
  allCourses?: boolean;
}) {
  const unfinished = tasks.filter((task) => !submitted.includes(task.id));
  const pending = unfinished.filter((task) => !isHomeworkClosed(task)).sort((a, b) => +a.due - +b.due);
  const closed = unfinished.filter(isHomeworkClosed);
  const completed = tasks.filter((task) => submitted.includes(task.id));
  const sections = [
    { title: "ยังไม่ส่งและยังส่งได้", tasks: pending },
    { title: "เลยกำหนดและยังไม่ส่ง", tasks: closed },
    ...(!allCourses ? [{ title: "ส่งแล้ว", tasks: completed }] : []),
  ];
  return (
    <div className="content-wrap">
      {!allCourses && <StudentCourseHeader active="การบ้าน" setScreen={setScreen} />}
      <PageHead
        title={allCourses ? "การบ้าน" : "การบ้านของวิชา"}
        description={allCourses ? "แบบประเมินที่ยังไม่ได้ส่งจากทุกวิชาที่คุณเรียน" : "ติดตามสถานะและกำหนดส่งแบบประเมินของวิชานี้"}
      >
        <Badge tone="blue">{pending.length} รายการที่ยังส่งได้</Badge>
      </PageHead>
      <div className="grid gap-6">
        {sections.filter((section) => section.tasks.length > 0).map((section) => (
          <section className="grid gap-3" key={section.title}>
            <h3 className="flex flex-wrap items-center gap-2">
              {section.title}
              <Badge tone="gray">{section.tasks.length}</Badge>
            </h3>
            {section.tasks.map((task) => {
              const sent = submitted.includes(task.id);
              const locked = isHomeworkClosed(task);
              const draft = drafts[task.id];
              return (
                <article className="card grid min-w-0 gap-4 p-4 sm:p-5" key={task.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-blue-800">{task.course.code} · {task.course.title}</p>
                      <h3 className="mt-1">{task.title}</h3>
                    </div>
                    <Badge tone={sent ? "green" : locked ? "red" : draft ? "blue" : "amber"}>
                      {sent ? "ส่งแล้ว" : locked ? "เลยกำหนด" : draft ? "ทำค้างไว้" : "ยังไม่เริ่ม"}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-end justify-between gap-3 border-t border-slate-200 pt-3">
                    <div className="grid gap-1 text-sm text-slate-600">
                      <p>รอบที่ {task.round} · {task.course.group} · 7 คำถาม · ประมาณ {task.minutes} นาที</p>
                      <p><b>{locked ? "ปิดรับแล้ว" : "กำหนดส่ง"}:</b> {homeworkDate.format(task.due)} น.</p>
                    </div>
                    <Button variant={sent || locked ? "secondary" : "primary"} icon="arrow" onClick={() => openTask(task)}>
                      {sent || locked ? "ดูรายละเอียด" : draft ? "ทำต่อ" : "เริ่มแบบประเมิน"}
                    </Button>
                  </div>
                </article>
              );
            })}
          </section>
        ))}
        {pending.length === 0 && (
          <div className="card p-5 text-slate-700">
            ตอนนี้ไม่มีแบบประเมินที่ต้องส่ง{allCourses ? "จากทุกวิชา" : "ในวิชานี้"}
          </div>
        )}
        {!allCourses && (
          <section className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div><h3>แบบประเมินรอบที่ 2</h3><p className="text-sm text-slate-600">ส่งแล้ว</p></div>
            <Button variant="secondary" onClick={() => setScreen("my-review")}>ดูคำตอบ</Button>
          </section>
        )}
      </div>
    </div>
  );
}

export function HomeworkDetail({
  goBack,
  task,
  submitted,
  draft,
  startReview,
}: {
  goBack: () => void;
  task: StudentHomework;
  submitted: boolean;
  draft?: ReviewDraft;
  startReview: () => void;
}) {
  const closed = isHomeworkClosed(task);
  const summary: [IconName, string, string, boolean?][] = [
    ["group", `${task.members.length - 1} คน + ตัวเอง`, "สมาชิกที่ต้องประเมิน"],
    ["edit", "7 คำถาม", "สเกลคะแนน 1–5"],
    ["clock", `${task.minutes} นาที`, "ใช้เวลาประมาณ"],
    ["calendar", `${homeworkDate.format(task.due)} น.`, closed ? "ปิดรับแล้ว" : "กำหนดส่ง", closed],
  ];
  return (
    <div className="content-wrap homework-detail">
      <div className="breadcrumb">
        <button onClick={goBack}>การบ้าน</button>
        <Icon name="chevron" size={14} />
        <b>รอบที่ {task.round}</b>
      </div>
      <div className="homework-title">
        <span>{task.course.code} · {task.course.title}</span>
        <h1>{task.title}</h1>
        <p>แบบประเมินรอบที่ {task.round} · {task.course.group}</p>
      </div>
      <div className="homework-privacy">
        <Icon name="shield" size={28} />
        <div>
          <h3>คำตอบของคุณเป็นความลับ</h3>
          <p>
            ชื่อของคุณจะไม่ถูกเปิดเผยต่อทั้งเพื่อนและอาจารย์ เพื่อนจะเห็นเฉพาะคะแนนเฉลี่ยและความเห็นแบบไม่ระบุชื่อ
            เมื่ออาจารย์เผยแพร่ผล
          </p>
        </div>
      </div>
      <div className="homework-summary">
        {summary.map(([icon, value, label, urgent]) => (
          <article className={urgent ? "urgent" : ""} key={value}>
            <Icon name={icon} />
            <div>
              <b>{value}</b>
              <span>{label}</span>
            </div>
          </article>
        ))}
      </div>
      <div className="homework-start card">
        <div>
          <b>{submitted ? "ส่งแบบประเมินแล้ว" : closed ? "เลยกำหนดส่ง" : draft ? "มีแบบร่างที่บันทึกไว้" : "พร้อมเริ่มประเมินแล้ว"}</b>
          {!submitted && !closed && <span>แบบร่างเก็บไว้ระหว่างการใช้งานในหน้านี้ โดยไม่บันทึกหลังรีเฟรช</span>}
        </div>
        {!submitted && !closed && (
          <Button className="full" onClick={startReview}>
            {draft ? "ทำแบบประเมินต่อ" : "เริ่มประเมิน"}
          </Button>
        )}
      </div>
    </div>
  );
}

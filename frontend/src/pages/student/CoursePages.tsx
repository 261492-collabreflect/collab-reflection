import { type Screen } from "../../types/index";
import { type StudentHomework, isHomeworkClosed, homeworkDate } from "../../data/homework";
import { StudentCourseHeader } from "../../features/course/components";
import { Avatar, Badge, Button } from "../../components/ui/index";
import { rounds } from "../../data/courses";
import { Icon } from "../../components/ui/Icon";
import { useState } from "react";

export function StudentCourse({
  setScreen,
  task,
  submitted,
  openTask,
}: {
  setScreen: (screen: Screen) => void;
  task: StudentHomework;
  submitted: boolean;
  openTask: () => void;
}) {
  const members = [
    ["ณัฐชา พรหมมา", "คุณ", "blue"],
    ["ชยพล วงศ์ดี", "ส่งแล้ว", "purple"],
    ["มนัสวี อินทร์แก้ว", "ส่งแล้ว", "green"],
    ["ภัทรดนัย คำมี", "ยังไม่ส่ง", "orange"],
  ];
  return (
    <div className="content-wrap">
      <StudentCourseHeader active="ภาพรวม" setScreen={setScreen} />
      <div className="teacher-line">
        <Avatar name="พิมพ์ชนก" size="sm" />
        <span>
          อาจารย์ผู้สอน <b>อ. ดร. พิมพ์ชนก วัฒนชัย</b>
        </span>
      </div>
      <div className="two-column">
        <section>
          <div className="section-title">
            <div>
              <h2>กำหนดการประเมิน</h2>
              <p>ติดตามสถานะและทำแบบประเมินในแต่ละรอบ</p>
            </div>
            <Badge tone="blue">4 รอบ</Badge>
          </div>
          <div className="round-list">
            {rounds.map((r, i) => (
              <article
                className={i === 2 ? "current" : ""}
                key={r.n}
                onClick={() => {
                  if (i === 0) setScreen("results");
                  else if (i === 1) setScreen("my-review");
                  else if (i === 2) openTask();
                  else setScreen("round-detail");
                }}
              >
                <div className="round-num">
                  <span>{r.n}</span>
                </div>
                <div className="round-info">
                  <div>
                    <h3>รอบที่ {r.n}</h3>
                    <Badge tone={i === 2 && submitted ? "green" : r.tone}>{i === 2 ? (submitted ? "ส่งแล้ว" : isHomeworkClosed(task) ? "ปิดแล้ว" : r.status) : r.status}</Badge>
                  </div>
                  <p>
                    <Icon name="calendar" size={15} />
                    {i === 2 ? `กำหนดส่ง ${homeworkDate.format(task.due)} น.` : r.date}
                  </p>
                </div>
                <div className="round-actions">
                  {r.action && (
                    <Button
                      variant={i === 2 ? "primary" : "secondary"}
                      onClick={
                        i === 2 ? openTask : () => setScreen("results")
                      }
                    >
                      {i === 2 ? "ดูการบ้าน" : r.action}
                    </Button>
                  )}
                  {i < 2 && (
                    <Button variant="ghost" icon="eye" onClick={() => setScreen("my-review")}>
                      ดูที่ฉันประเมิน
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
        <aside className="member-card">
          <div className="member-card-head">
            <div>
              <span>กลุ่มของคุณ</span>
              <h2>Team Orbit</h2>
            </div>
            <div className="stacked-avatars">
              <Avatar name="นัท" size="sm" />
              <Avatar name="ชย" color="purple" size="sm" />
              <Avatar name="มน" color="green" size="sm" />
            </div>
          </div>
          <div className="member-status-head">
            <span>สมาชิก 4 คน</span>
            <span>สถานะรอบที่ 3</span>
          </div>
          {members.map(([name, status, color], i) => (
            <div className="member-row" key={name}>
              <Avatar name={name} color={color} size="sm" />
              <div>
                <b>{name}</b>
                <span>{i === 0 ? "รหัส 650610234" : `รหัส 6506102${35 + i}`}</span>
              </div>
              <span className={status === "ยังไม่ส่ง" ? "pending" : "done"}>
                {status === "ส่งแล้ว" && <Icon name="check" size={14} />} {status}
              </span>
            </div>
          ))}
          <div className="privacy-note">
            <Icon name="shield" size={18} />
            <p>
              <b>ผลประเมินไม่เปิดเผยชื่อ</b>
              <span>สมาชิกจะไม่ทราบว่าใครเป็นผู้ให้คะแนนหรือฟีดแบ็ก</span>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function StudentMembers({ setScreen }: { setScreen: (screen: Screen) => void }) {
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("ทุกกลุ่ม");
  const members = [
    ["ณัฐชา พรหมมา", "650610234", "Team Orbit"],
    ["ชยพล วงศ์ดี", "650610235", "Team Orbit"],
    ["มนัสวี อินทร์แก้ว", "650610236", "Team Orbit"],
    ["ภัทรดนัย คำมี", "650610237", "Team Orbit"],
    ["ชนากานต์ สุขดี", "650610238", "Team Pixel"],
    ["ศุภกิจ แสงทอง", "650610239", "Team Pixel"],
    ["ปาริชาติ แก้วมา", "650610240", "Team Nova"],
  ].filter(
    (member) =>
      (group === "ทุกกลุ่ม" || member[2] === group) && `${member[0]} ${member[1]}`.includes(search),
  );
  return (
    <div className="content-wrap">
      <StudentCourseHeader active="สมาชิกและกลุ่ม" setScreen={setScreen} />
      <div className="student-section-head">
        <div>
          <h2>สมาชิกในรายวิชา</h2>
          <p>รายชื่อนักศึกษา 42 คน โดยแสดงเฉพาะข้อมูลที่จำเป็น</p>
        </div>
        <Badge tone="blue">{members.length} คน</Badge>
      </div>
      <div className="student-member-tools">
        <div className="search-box">
          <Icon name="search" size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ค้นหาชื่อหรือรหัสนักศึกษา..."
          />
        </div>
        <label className="filter-select">
          <Icon name="group" size={17} />
          <select value={group} onChange={(event) => setGroup(event.target.value)}>
            <option>ทุกกลุ่ม</option>
            <option>Team Orbit</option>
            <option>Team Pixel</option>
            <option>Team Nova</option>
          </select>
        </label>
      </div>
      <div className="student-member-list card">
        {members.map((member, i) => (
          <div key={member[1]}>
            <Avatar
              name={member[0]}
              color={["blue", "purple", "green", "orange"][i % 4]}
              size="md"
            />
            <div>
              <b>{member[0]}</b>
              <span>รหัสนักศึกษา {member[1]}</span>
            </div>
            <Badge tone={member[2] === "Team Orbit" ? "blue" : "gray"}>{member[2]}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StudentGroups({
  setScreen,
  toast,
}: {
  setScreen: (screen: Screen) => void;
  toast: (message: string) => void;
}) {
  const groups = [
    ["Team Orbit", ["ณัฐชา พรหมมา", "ชยพล วงศ์ดี", "มนัสวี อินทร์แก้ว", "ภัทรดนัย คำมี"]],
    ["Team Pixel", ["ชนากานต์ สุขดี", "ศุภกิจ แสงทอง", "ปาริชาติ แก้วมา"]],
    ["Team Nova", ["ธนภัทร สุวรรณ", "วิรากานต์ ใจดี"]],
  ] as const;
  const [expanded, setExpanded] = useState(["Team Orbit"]);
  return (
    <div className="content-wrap">
      <StudentCourseHeader active="สมาชิกและกลุ่ม" setScreen={setScreen} />
      <div className="student-section-head">
        <div>
          <h2>กลุ่มในรายวิชา</h2>
          <p>อาจารย์เปิดให้นักศึกษาเลือกเข้ากลุ่มได้ด้วยตนเอง</p>
        </div>
        <Badge tone="green">เปิดให้เลือกกลุ่ม</Badge>
      </div>
      <div className="student-groups-list">
        {groups.map(([name, members], i) => {
          const mine = i === 0;
          const open = expanded.includes(name);
          const full = members.length >= 4;
          return (
            <article className={`card student-group-card ${mine ? "mine" : ""}`} key={name}>
              <button
                className="student-group-head"
                onClick={() =>
                  setExpanded((items) =>
                    items.includes(name) ? items.filter((item) => item !== name) : [...items, name],
                  )
                }
              >
                <div>
                  <span className={`team-color c${i}`}></span>
                  <h3>{name}</h3>
                  {mine && <Badge tone="blue">กลุ่มของคุณ</Badge>}
                  <small>{members.length}/4 คน</small>
                </div>
                <Icon name="chevron" size={18} />
              </button>
              {open && (
                <div className="student-group-body">
                  {members.map((member, j) => (
                    <div key={member}>
                      <Avatar
                        name={member}
                        color={["blue", "purple", "green", "orange"][j]}
                        size="sm"
                      />
                      <b>{member}</b>
                      {mine && j === 0 && <span>คุณ</span>}
                    </div>
                  ))}
                  <div className="student-group-action">
                    {mine ? (
                      <Button variant="danger" onClick={() => toast("ส่งคำขอออกจากกลุ่มแล้ว")}>
                        ออกจากกลุ่ม
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        disabled={full}
                        onClick={() => toast(`เข้าร่วม ${name} แล้ว`)}
                      >
                        {full ? "กลุ่มเต็ม" : "เข้าร่วมกลุ่ม"}
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
      <div className="student-section-head all-members-head">
        <div>
          <h2>รายชื่อทั้งวิชา</h2>
          <p>แสดงเฉพาะชื่อ รหัสนักศึกษา และกลุ่ม</p>
        </div>
        <Badge tone="gray">42 คน</Badge>
      </div>
      <div className="student-member-list card">
        {groups
          .flatMap(([, members]) => members)
          .map((member, i) => (
            <div key={member}>
              <Avatar
                name={member}
                color={["blue", "purple", "green", "orange"][i % 4]}
                size="sm"
              />
              <div>
                <b>{member}</b>
                <span>รหัสนักศึกษา 6506102{34 + i}</span>
              </div>
              <Badge tone="gray">
                {groups.find(([, members]) => members.some((name) => name === member))?.[0]}
              </Badge>
            </div>
          ))}
      </div>
    </div>
  );
}

export function RoundDetail({ setScreen }: { setScreen: (screen: Screen) => void }) {
  return (
    <div className="content-wrap">
      <StudentCourseHeader active="ภาพรวม" setScreen={setScreen} round={4} />
      <div className="upcoming-round card">
        <div className="upcoming-icon">
          <Icon name="calendar" size={29} />
        </div>
        <Badge tone="amber">กำลังจะมาถึง</Badge>
        <h1>แบบประเมินรอบที่ 4</h1>
        <p>รอบนี้ยังไม่เปิดให้ทำ คุณสามารถกลับมาเริ่มประเมินได้ตามวันและเวลาด้านล่าง</p>
        <div className="open-schedule">
          <div>
            <span>วันเวลาเปิด</span>
            <b>14 ต.ค. 2568 · 09:00 น.</b>
          </div>
          <Icon name="arrow" />
          <div>
            <span>วันเวลาปิด</span>
            <b>20 ต.ค. 2568 · 23:59 น.</b>
          </div>
        </div>
        <Button disabled>ยังไม่เปิดให้ทำแบบประเมิน</Button>
      </div>
    </div>
  );
}

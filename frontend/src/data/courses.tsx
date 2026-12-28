export const courses = [
  {
    code: "261211",
    title: "การออกแบบซอฟต์แวร์",
    en: "Software Design",
    group: "Team Orbit",
    students: 42,
    section: "ตอน 001",
    status: "เปิดรับ",
    tone: "blue" as const,
    note: "รอบที่ 3 · เหลือ 6 วัน",
    progress: 68,
    color: "course-blue",
  },
  {
    code: "261361",
    title: "การปฏิสัมพันธ์ระหว่างมนุษย์กับคอมพิวเตอร์",
    en: "Human–Computer Interaction",
    group: "Team Pixel",
    students: 36,
    section: "ตอน 001",
    status: "เผยแพร่แล้ว",
    tone: "green" as const,
    note: "รอบที่ 2 · ดูผลได้แล้ว",
    progress: 100,
    color: "course-indigo",
  },
  {
    code: "001201",
    title: "ทักษะชีวิตและการทำงานเป็นทีม",
    en: "Life Skills & Teamwork",
    group: "กลุ่ม 7",
    students: 58,
    section: "ตอน 003",
    status: "ปิดแล้ว",
    tone: "gray" as const,
    note: "รอบที่ 1 · รอเผยแพร่ผล",
    progress: 100,
    color: "course-cyan",
  },
];

export const rounds = [
  { n: 1, date: "12–18 ส.ค. 2568", status: "เผยแพร่ผลแล้ว", tone: "green" as const, action: "ดูผล" },
  { n: 2, date: "2–8 ก.ย. 2568", status: "ปิดแล้ว", tone: "gray" as const, action: "" },
  { n: 3, date: "23–29 ก.ย. 2568", status: "เปิดรับ", tone: "blue" as const, action: "ทำแบบประเมิน" },
  { n: 4, date: "14–20 ต.ค. 2568", status: "กำลังจะมาถึง", tone: "amber" as const, action: "" },
];

export const studentCourseTabs = [
  ["ภาพรวม", "student-course"],
  ["สมาชิกและกลุ่ม", "student-groups"],
  ["การบ้าน", "student-tasks"],
  ["ผลลัพธ์", "results"],
] as const;

export type ResultCourse = (typeof courses)[number];

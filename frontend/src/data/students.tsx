export type DashboardStudent = {
  id: string;
  name: string;
  team: string;
  self: number;
  peer: number;
  selfScores: number[];
  peerScores: number[][];
  submitted: boolean;
  complete: boolean;
  history: number[];
  feedback: readonly [string, string];
};

export const dashboardAverage = (values: number[]) => values.reduce((total, value) => total + value, 0) / values.length;

export const dashboardGap = (student: DashboardStudent) => student.peer - student.self;

export const dashboardFlag = (student: DashboardStudent) => student.submitted && Math.abs(dashboardGap(student)) >= 0.8;

export const scoreGapLabel = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(1)}`;

export const dashboardStudents: DashboardStudent[] = ([
  ["ณัฐชา พรหมมา", "Team A", 20, 68, true, true, "ช่วยติดตามงานและสรุปประเด็นให้เพื่อนเข้าใจง่าย", "แบ่งเวลาให้สมาชิกแต่ละคนเสนอความเห็นก่อนสรุป"],
  ["ชยพล วงศ์ดี", "Team A", 24, 48, true, true, "ตรวจรายละเอียดชิ้นงานได้รอบคอบ", "แจ้งทีมให้เร็วขึ้นเมื่อเจออุปสรรค"],
  ["มนัสวี อินทร์แก้ว", "Team A", 19, 61, true, false, "จัดเอกสารและข้อมูลของทีมเป็นระบบ", "สื่อสารความคืบหน้าระหว่างงานให้สม่ำเสมอ"],
  ["ภัทรดนัย คำมี", "Team B", 16, 65, true, true, "ช่วยตั้งคำถามและเสนอแนวทางใหม่ให้ทีม", "จดข้อสรุปหลังการประชุมให้ชัดขึ้น"],
  ["ชนากานต์ สุขดี", "Team B", 21, 66, true, true, "รับฟังเพื่อนและส่งมอบงานตรงเวลา", "แบ่งงานใหญ่เป็นขั้นตอนที่ติดตามได้ง่ายขึ้น"],
  ["ศุภกิจ แสงทอง", "Team C", 23, 57, true, true, "ทดลองวิธีแก้ปัญหาได้หลากหลาย", "ทบทวนข้อตกลงเรื่องคุณภาพงานพร้อมกับทีม"],
  ["ปาริชาติ แก้วมา", "Team C", 20, 60, false, false, "จัดการงานที่ได้รับมอบหมายได้ดี", "ขอความช่วยเหลือแต่เนิ่น ๆ เมื่องานติดขัด"],
  ["ธนภัทร สุวรรณ", "Team D", 15, 63, true, true, "ช่วยเพื่อนแก้ปัญหาและตรวจงานก่อนส่ง", "อธิบายเหตุผลของทางเลือกให้ทีมเข้าใจมากขึ้น"],
] as const).map(([name, team, selfTotal, peerTotal, submitted, complete, strength, improvement], index) => {
  const scoreItems = (total: number, count: number) =>
    Array.from({ length: count }, (_, i) => Math.floor(total / count) + Number((i + index) % count < total % count));
  const selfScores = scoreItems(selfTotal, 5);
  const peerScores = Array.from({ length: 3 }, (_, i) => scoreItems(peerTotal, 15).slice(i * 5, i * 5 + 5));
  const peer = dashboardAverage(peerScores.flat());
  return {
    id: `6506102${34 + index}`, name, team, self: dashboardAverage(selfScores), peer, selfScores, peerScores, submitted, complete,
    history: [peer - 0.4 + (index % 3) * 0.12, peer - 0.2 + (index % 2) * 0.14, peer],
    feedback: [strength, improvement],
  };
});

export type TeacherReviewNote = { feedback: string; published: boolean };

export const emptyTeacherReviewNote: TeacherReviewNote = { feedback: "", published: false };

export type TeacherReviewNotes = {
  notes: Record<string, TeacherReviewNote>;
  setNote: (id: string, note: TeacherReviewNote) => void;
};

export const studentRows = [
  ["ณัฐชา พรหมมา", "650610234", "nutcha_p@cmu.ac.th", "Team A", "ใช้งานอยู่"],
  ["ชยพล วงศ์ดี", "650610235", "chayapon_w@cmu.ac.th", "Team A", "ใช้งานอยู่"],
  ["มนัสวี อินทร์แก้ว", "650610236", "manatsawee_i@cmu.ac.th", "Team A", "ใช้งานอยู่"],
  ["ภัทรดนัย คำมี", "650610237", "phatdanai_k@cmu.ac.th", "Team B", "ใช้งานอยู่"],
  ["ชุติมา คำปัน", "650610238", "chutima_k@cmu.ac.th", "ยังไม่มีกลุ่ม", "รอตอบรับ"],
  ["กิตติศักดิ์ ดีพร้อม", "650610239", "kittisak_d@cmu.ac.th", "ยังไม่มีกลุ่ม", "ใช้งานอยู่"],
];

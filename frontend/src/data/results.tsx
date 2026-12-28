export const studentResultRecords = [
  {
    code: "261211",
    round: 1,
    peer: [4.5, 4.2, 3.8, 4.7, 4.3],
    self: [4, 4, 4, 5, 4],
    teamAverage: 3.9,
    published: "22 ส.ค. 2568",
    reviewers: 3,
    strength: "คุณรับผิดชอบงาน ส่งตรงเวลา และอธิบายเรื่องที่ซับซ้อนให้เพื่อนเข้าใจง่าย ช่วยให้ทีมตัดสินใจได้เร็วขึ้น",
    improvement: "ลองเปิดโอกาสให้เพื่อนเสนอแนวคิดก่อนสรุป และแจ้งความคืบหน้าให้ทีมบ่อยขึ้นเพื่อให้ประสานงานได้ทันเวลา",
    instructor: "อ. ดร. พิมพ์ชนก วัฒนชัย",
    feedback: "ลองฝึกการฟังเชิงลึกและชวนสมาชิกที่ยังไม่ค่อยพูดให้มีส่วนร่วมมากขึ้น",
  },
  {
    code: "261361",
    round: 2,
    peer: [4.2, 4.6, 4.1, 4.0, 4.1],
    self: [4, 5, 4, 4, 4],
    teamAverage: 4.1,
    published: "10 ก.ย. 2568",
    reviewers: 3,
    strength: "คุณนำข้อค้นพบจากการทดสอบกับผู้ใช้มาอธิบายให้ทีมเข้าใจ และปรับต้นแบบตามข้อเสนอแนะได้ตรงประเด็น",
    improvement: "ลองบันทึกเหตุผลที่เลือกแนวทางออกแบบและแชร์ให้ทีมก่อนเริ่มแก้ต้นแบบ เพื่อให้ทุกคนตัดสินใจจากข้อมูลเดียวกัน",
  },
];

export function studentResultAverage(record: (typeof studentResultRecords)[number]) {
  return record.peer.reduce((sum, score) => sum + score, 0) / record.peer.length;
}

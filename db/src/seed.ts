// ข้อมูลตัวอย่างสำหรับพัฒนาบนเครื่อง: pnpm db:seed (ข้อมูลปลอมเท่านั้น)
// รันซ้ำได้ (มีอยู่แล้วจะข้าม) ไม่ลบข้อมูลเดิม
// TODO (B-07): เพิ่มวิชา กลุ่ม รอบ และคำถามตัวอย่าง
import { createDb } from "./client.ts";
import { databaseUrl, loadRootEnv } from "./env.ts";
import { users, type NewUser } from "./schema.ts";

loadRootEnv();

const sampleUsers: NewUser[] = [
  {
    cmuAccount: "admin@cmu.ac.th",
    firstnameTh: "แอดมิน",
    lastnameTh: "ระบบ",
    accountType: "MISEmpAcc",
    isAdmin: true,
  },
  {
    cmuAccount: "teacher@cmu.ac.th",
    firstnameTh: "อาจารย์",
    lastnameTh: "ตัวอย่าง",
    accountType: "MISEmpAcc",
  },
  {
    cmuAccount: "student1@cmu.ac.th",
    studentId: "000000001",
    firstnameTh: "นักศึกษา",
    lastnameTh: "หนึ่ง",
    accountType: "StdAcc",
  },
  {
    cmuAccount: "student2@cmu.ac.th",
    studentId: "000000002",
    firstnameTh: "นักศึกษา",
    lastnameTh: "สอง",
    accountType: "StdAcc",
  },
];

const { db, close } = createDb(databaseUrl(), { max: 1 });
try {
  const inserted = await db
    .insert(users)
    .values(sampleUsers)
    .onConflictDoNothing({ target: users.cmuAccount })
    .returning({ cmuAccount: users.cmuAccount });
  console.log(`seed users: เพิ่ม ${inserted.length} / ${sampleUsers.length} (ที่เหลือมีอยู่แล้ว)`);
} finally {
  await close();
}

// ข้อมูลตัวอย่างสำหรับพัฒนาบนเครื่อง: pnpm db:seed
// รันซ้ำได้ (มีอยู่แล้วจะข้าม) ไม่ลบข้อมูลเดิม
import { createDb } from "./client.ts";
import { databaseUrl, loadRootEnv } from "./env.ts";
import { users, type NewUser } from "./schema.ts";

loadRootEnv();

const sampleUsers: NewUser[] = [
  { cmuAccount: "admin@cmu.ac.th", name: "แอดมิน ระบบ", role: "admin" },
  { cmuAccount: "teacher@cmu.ac.th", name: "อาจารย์ ตัวอย่าง", role: "instructor" },
  { cmuAccount: "student1@cmu.ac.th", name: "นักศึกษา หนึ่ง", role: "student" },
  { cmuAccount: "student2@cmu.ac.th", name: "นักศึกษา สอง", role: "student" },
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

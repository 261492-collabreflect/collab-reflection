# DB

schema, migration และข้อมูลตัวอย่างของ Postgres ใช้ Drizzle ORM
หลังบ้าน import จาก `@collab/db` ได้เลย ไม่ต้องคัดไฟล์ไปไว้ใน backend

## โครงสร้าง

```
src/schema.ts           ตารางทั้งหมด (แก้ที่นี่ที่เดียว)
src/seed.ts             ผู้ใช้ตัวอย่าง (ข้อมูลปลอมเท่านั้น)
migrations/             ไฟล์ .sql ที่ pnpm db:generate สร้างให้ ห้ามแก้เอง
postgres-init/init.sh   สร้าง user ของแอปตอนสร้าง volume ครั้งแรก
```

## แก้ schema

- แก้ `src/schema.ts` (ชื่อ field เขียน camelCase ใน DB จะเป็น snake_case ให้เอง)
- ที่ root: `pnpm db:generate --name <ชื่อสั้นๆ>` เช่น `--name add_courses` จะได้ไฟล์ใหม่ใน `migrations/`
- เปิดดูไฟล์ `.sql` ที่ได้ว่าถูกต้อง (โดยเฉพาะการลบหรือเปลี่ยนชื่อคอลัมน์)
- `pnpm db:migrate` ใช้กับ DB บนเครื่อง
- commit `schema.ts` + ไฟล์ใน `migrations/` ทั้งหมดใน PR เดียวกัน
- ห้ามแก้ไฟล์ migration ที่ merge เข้า `main` ไปแล้ว ต้องแก้ให้สร้าง migration ใหม่
- ถ้า migration ชนกับเพื่อน (ได้เลขเดียวกัน เช่น `0003_...` ทั้งคู่): คนที่ merge ทีหลังลบ migration ของตัวเอง
  (ไฟล์ `.sql` และ snapshot ใน `migrations/meta/`) แล้ว pull `main` ล่าสุด, `pnpm db:migrate`, `pnpm db:generate` ใหม่

## คำสั่งอื่น

- `pnpm db:studio` เปิดเว็บไว้ดู/แก้ข้อมูลใน DB
- `pnpm db:seed` ใส่ผู้ใช้ตัวอย่าง (รันซ้ำได้ ไม่ซ้ำ)
- ล้าง DB บนเครื่องแล้วเริ่มใหม่ (ข้อมูลหายหมด):
  `docker compose down -v` แล้ว `pnpm db:up`, `pnpm db:migrate`, `pnpm db:seed`
- ห้าม commit ไฟล์ backup ของ DB จริง (`.dump`, `.backup`) เพราะอาจมีข้อมูลนักศึกษา

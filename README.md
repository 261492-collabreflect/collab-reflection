# Collab Reflection

โปรเจคจบ: ระบบเว็บสำหรับสะท้อนและประเมินการทำงานเป็นทีม
ทุกส่วน (หน้าบ้าน หลังบ้าน DB) อยู่ใน repo นี้ repo เดียว

## ทำงานในโฟลเดอร์ไหน

ไฟล์ที่ root เป็น config ที่ตั้งไว้แล้ว ไม่ต้องแตะ

| โฟลเดอร์    | คืออะไร                                      | ใครทำ   | อ่านเพิ่ม                                   |
| ---------- | ------------------------------------------- | ------- | ---------------------------------------- |
| `frontend` | หน้าเว็บ React + Vite (หน้าแอดมินอยู่ใต้ `/admin`) | หน้าบ้าน  | [frontend/README.md](frontend/README.md) |
| `backend`  | API Express                                 | หลังบ้าน  | [backend/README.md](backend/README.md)   |
| `db`       | schema + migration + seed ของ Postgres      | หลังบ้าน  | [db/README.md](db/README.md)             |
| `shared`   | type ของ API ที่หน้าบ้านกับหลังบ้านใช้ร่วมกัน         | ทั้งสองฝั่ง | `shared/src/`                            |

## Setup (ทำครั้งแรกครั้งเดียว)

- ติดตั้ง Node.js 24, Docker Desktop และ pnpm: `npm install -g pnpm`
- `git clone <url ของ repo>` แล้ว `cd` เข้าโฟลเดอร์
- `pnpm install` (ติดตั้งให้ทุกส่วนในครั้งเดียว)
- สร้าง `.env` จาก `.env.example` (ไฟล์เดียวใช้ทั้งโปรเจค)
  - Mac/Linux: `cp .env.example .env`
  - Windows PowerShell: `Copy-Item .env.example .env`
- เปิด Docker Desktop แล้ว `pnpm db:up` เพื่อเปิด DB
- `pnpm db:migrate` สร้างตาราง
- `pnpm db:seed` ใส่ผู้ใช้ตัวอย่าง (แอดมิน / อาจารย์ / นักศึกษา)

## Usage (ทุกวัน)

- เปิด Docker Desktop แล้ว `pnpm db:up` (ถ้า DB ยังไม่เปิด)
- `pnpm dev` เปิดหน้าบ้าน (5173) กับหลังบ้าน (3001) พร้อมกัน
  - เปิดแยก: `pnpm dev:frontend` / `pnpm dev:backend`
- เปิด http://localhost:5173 หน้าแรกบอกว่า Frontend / Backend / Database ต่อกันได้ไหม
- http://localhost:5173/admin ตัวอย่างหน้าแอดมิน (รายชื่อผู้ใช้จาก DB)
- มีคนเพิ่ม migration ใน `main`: `git pull` แล้ว `pnpm install` และ `pnpm db:migrate`
- ติดตั้ง package เพิ่ม ต้องบอกว่าใส่ส่วนไหน เช่น `pnpm --filter @collab/frontend add lucide-react`
- ปิด DB: `pnpm db:down`

## ก่อนเปิด PR

- ห้าม push ตรงเข้า `main` ทำบน branch ของตัวเอง เช่น `feat/admin-user-list`, `fix/login-error`
- commit message ขึ้นต้นด้วย `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`
- `git pull origin main` ให้เป็นล่าสุด
- `pnpm check` ต้องผ่าน (format + lint + typecheck + test ทุกส่วน)
  - ถ้าไม่ผ่านแค่เรื่อง format: `pnpm format` แล้ว commit ใหม่
- เปิด PR เข้า `main` กรอก template ให้ครบ ให้เพื่อน approve อย่างน้อย 1 คนก่อน merge
- 1 PR = 1 เรื่อง merge แล้วลบ branch ทิ้ง
- repo นี้เป็น Public: ห้าม commit `.env` รหัสผ่าน / API key, ไฟล์ backup ของ DB หรือข้อมูลนักศึกษาจริง

ฟีเจอร์ที่ใช้ทั้งสองฝั่ง: หลังบ้านเพิ่ม type ใน `shared` ก่อน
หน้าบ้านจะเริ่มทำหน้าจอจาก type นั้นได้เลย ไม่ต้องรอ API เสร็จ

## Containerization and test

เหมือนชุด `preflight` (`pf-db`, `pf-backend`, `pf-frontend`) ในวิชา fullstack แต่เปิดคำสั่งเดียว
ไว้เช็กว่าโค้ดที่ build แบบ production ยังทำงาน ควรลองก่อน PR ที่แก้ Dockerfile, dependency หรือ config

- `pnpm stack:up` build แล้วเปิด `collab-db`, `collab-backend`, `collab-frontend` (ครั้งแรกนานหลายนาที)
- เปิด http://localhost:8000 (หลังบ้านรัน migration ให้เองตอนเปิด)
- แก้โค้ดแล้วต้อง `pnpm stack:up` ใหม่ถึงจะเห็นผล
- ดู log: `pnpm stack:logs`
- ปิด: `pnpm stack:down`

## ปัญหาที่เจอบ่อย

- **`pnpm db:up` แล้วพอร์ต 5432 ถูกใช้อยู่**: มี Postgres ตัวอื่นเปิดอยู่ (เช่น `pf-db` ของวิชา fullstack)
  ปิดตัวนั้นใน Docker Desktop หรือเปลี่ยน `POSTGRES_PORT` ใน `.env` เป็น 5433
- **หน้าแรกขึ้น Database เชื่อมต่อไม่ได้**: ยังไม่ได้เปิด Docker Desktop / `pnpm db:up` หรือ `.env` ไม่ตรง
- **ตอน `pnpm db:migrate` มีข้อความ `NOTICE ... already exists, skipping`**: ไม่ใช่ error ไม่ต้องสนใจ
- **แก้รหัสผ่าน DB ใน `.env` แล้วไม่มีผล**: user ของ DB สร้างแค่ตอนสร้าง volume ครั้งแรก
  ต้อง `docker compose down -v` แล้ว `pnpm db:up` ใหม่ (ข้อมูลหาย)
- **`pnpm stack:up` ขึ้น `ETIMEDOUT` / `fetch failed`**: เน็ตใน Docker โหลด package ไม่ทัน รันซ้ำอีกรอบ
- **พอร์ต 8000 ถูกใช้อยู่**: เปลี่ยน `STACK_PORT` ใน `.env`

## ยังไม่ได้ทำ

- ระบบ login (เช่น CMU OAuth) แล้วผูกกับ `requireRole`
- schema จริงของโปรเจค (ตอนนี้มีแค่ตาราง `users`) อ้างอิง schema ของ CollabReflect เดิมได้จาก repo `DataBase` ใน org FullStackCMU
- deploy ขึ้น server จริง และ CI/CD

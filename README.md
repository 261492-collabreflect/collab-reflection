# Collab Reflection

ระบบประเมินการทำงานเป็นทีม (peer / self evaluation) ทุกส่วนอยู่ใน repo นี้

```
frontend/   หน้าเว็บ + หน้าแอดมิน       อ่านต่อ frontend/README.md
backend/    API                       อ่านต่อ backend/README.md
db/         schema, migration, seed   อ่านต่อ db/README.md
shared/     type ที่หน้าบ้านกับหลังบ้านใช้ร่วมกัน
```

## Setup

- ติดตั้ง Node.js 24, Docker Desktop และ pnpm (`npm install -g pnpm`)
- `pnpm install`
- สร้าง `.env` จาก `.env.example` (Windows: `Copy-Item .env.example .env`)
- เปิด Docker Desktop แล้ว `pnpm db:up` เพื่อเปิด DB (= `docker compose up -d postgres`)
- `pnpm db:migrate` สร้างตาราง
- `pnpm db:seed` ใส่ผู้ใช้ตัวอย่าง

## Usage

- `pnpm dev` เปิดหน้าบ้าน http://localhost:5173 และหลังบ้าน http://localhost:3001
- `pnpm db:down` ปิด DB
- `pnpm db:studio` ดู / แก้ข้อมูลใน DB
- หลัง `git pull` ให้ `pnpm install` และ `pnpm db:migrate`
- ติดตั้ง package: `pnpm --filter @collab/frontend add <ชื่อ>` (หรือ `@collab/backend`)

## Containerization and test

- `pnpm stack:up` build แล้วเปิด db + backend + frontend (= `docker compose --profile stack up -d --build`)
- เปิด http://localhost:8000
- `pnpm stack:logs` ดู log
- `pnpm stack:down` ปิด

## ก่อนเปิด PR

- แยก branch จาก `main` เช่น `feat/b04-openapi`, `fix/login-error`
- commit ขึ้นต้นด้วย `feat:`, `fix:`, `docs:`, `chore:`
- `pnpm check` ต้องผ่าน (ไม่ผ่านเรื่อง format ให้ `pnpm format`)
- เปิด PR เข้า `main` แล้ว Squash and merge
- ห้าม commit `.env`, รหัสผ่าน หรือข้อมูลนักศึกษาจริง (repo นี้เป็น Public)

## ปัญหาที่เจอบ่อย

- พอร์ต 5432 ถูกใช้: ปิด Postgres ตัวอื่น (เช่น `pf-db`) หรือเปลี่ยน `POSTGRES_PORT` ใน `.env`
- `NOTICE ... already exists` ตอน migrate: ไม่ใช่ error
- ล้าง DB แล้วเริ่มใหม่ (ข้อมูลหายหมด): `docker compose down -v` แล้ว `pnpm db:up`, `pnpm db:migrate`, `pnpm db:seed`
- `pnpm stack:up` ขึ้น `ETIMEDOUT`: เน็ตใน Docker ช้า รันซ้ำอีกรอบ

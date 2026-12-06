# Backend

API ด้วย Express + zod เปิดที่ http://localhost:3001/api (วิธีรันดู [README หน้าแรก](../README.md))

## โครงสร้าง

```
src/
  index.ts              เปิด server + ต่อ DB
  app.ts                middleware และ mount router ทั้งหมด
  env.ts                อ่าน/ตรวจค่าใน .env
  routes/               หนึ่ง resource = หนึ่งไฟล์
  middlewares/          error handler, loadSession, requireAuth, requireAdmin
  services/             โค้ดที่คุยกับ DB (เช่น auth-store.ts ของระบบ login)
  lib/http.ts           ok() และ HttpError
  lib/session.ts        token / cookie ของ session
tests/                  test ด้วย vitest + supertest
```

## ข้อตกลง

- ทุก route อยู่ใต้ `/api` หนึ่ง resource = หนึ่งไฟล์ใน `src/routes/` แล้ว mount ใน `src/app.ts`
  ก็อปแบบจาก [src/routes/users.ts](src/routes/users.ts)
- สำเร็จตอบ `{ msg, data }` ด้วย `ok(res, data)` / error ตอบ `{ message, type }`
- ตรวจ input ด้วย zod (`schema.parse(req.body)`) ผิดจะได้ 400 เอง
- error ที่ต้องการ status: `throw new HttpError(404, "ไม่พบ...")` ข้อความภาษาไทย หน้าบ้านแสดงได้เลย
- ส่งออกตาม type ใน `@collab/shared` ไม่ส่ง row ของ DB ตรงๆ
- `req.user` มีค่าเมื่อ login อยู่ (ใส่ให้ทุก route แล้ว) route ที่ต้อง login ใส่ `requireAuth`
  route ของแอดมินทั้งระบบใส่ `requireAdmin`
- บทบาทในวิชา (อาจารย์ / นักศึกษา) อยู่ที่ตาราง `enrollments` ไม่ใช่ที่ `users`
- ห้าม log ข้อความ error ของ DB (มีค่าที่ผู้ใช้ส่งมาปนอยู่)
- test อยู่ใน `tests/` ดูแบบที่ [tests/app.test.ts](tests/app.test.ts) รันด้วย `pnpm --filter @collab/backend test`

## Login ตอน dev

ยังไม่มี CMU OAuth (B-05) ใช้ dev-login แทน: ต้องมี `DEV_LOGIN=true` ใน `.env` และรัน `pnpm db:seed` แล้ว

- เปิด http://localhost:5173 กด F12 → Console แล้ววาง (เปลี่ยนอีเมลเป็นคนที่อยากเป็น)
  `fetch("/api/auth/dev-login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cmuAccount: "admin@cmu.ac.th" }) })`
- ผู้ใช้ใน seed: `admin@cmu.ac.th` (แอดมิน), `teacher@cmu.ac.th`, `student1@cmu.ac.th`, `student2@cmu.ac.th`
- ดูว่าเป็นใครอยู่: http://localhost:5173/api/auth/me / ออก: `fetch("/api/auth/logout", { method: "POST" })`
- session อยู่ในตาราง `sessions` (เก็บแค่ hash ของ token) หมดอายุตาม `SESSION_TTL_HOURS`

## API (OpenAPI)

- สัญญาของ API ทั้งหมดอยู่ที่ [openapi.yaml](openapi.yaml) ตกลงกับหน้าบ้านที่ไฟล์นี้ก่อนเขียน route
- เพิ่ม / เปลี่ยน endpoint: แก้ `openapi.yaml` และ type ใน `shared/src/` ใน PR เดียวกับโค้ด
- เปิดดูแบบหน้าเว็บ: ติดตั้ง extension "OpenAPI (Swagger) Editor" ใน VS Code แล้วกดไอคอน preview
  หรือคัดลอกทั้งไฟล์ไปวางใน https://editor.swagger.io

แก้ตารางใน DB ดู [db/README.md](../db/README.md)

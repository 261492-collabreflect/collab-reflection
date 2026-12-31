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
- route ที่รับ body ใช้ `validateBody(schema)`; request มี `x-request-id` สำหรับ trace และ logger
- error ที่ต้องการ status: `throw new HttpError(404, "ไม่พบ...")` ข้อความภาษาไทย หน้าบ้านแสดงได้เลย
- ส่งออกตาม type ใน `@collab/shared` ไม่ส่ง row ของ DB ตรงๆ
- `req.user` มีค่าเมื่อ login อยู่ (ใส่ให้ทุก route แล้ว) route ที่ต้อง login ใส่ `requireAuth`
  route ของแอดมินทั้งระบบใส่ `requireAdmin`
- บทบาทในวิชา (อาจารย์ / นักศึกษา) อยู่ที่ตาราง `enrollments` ไม่ใช่ที่ `users`
- ใช้ `requireCourseRole(db, "instructor" | "student")` กับ route ของวิชา
- ห้าม log ข้อความ error ของ DB (มีค่าที่ผู้ใช้ส่งมาปนอยู่)
- test อยู่ใน `tests/` ดูแบบที่ [tests/app.test.ts](tests/app.test.ts) รันด้วย `pnpm --filter @collab/backend test`

## Login

- `req.user` มาจาก cookie `cr_session` ที่ชี้ไปตาราง `sessions` (เก็บแค่ hash ของ token) หมดอายุตาม `SESSION_TTL_HOURS`
- สร้าง session ด้วย `startSession(res, options, userId)` ใน `src/routes/auth.ts`
- ยังไม่มีทาง login: CMU OAuth (B-05) และ dev login (B-09) ยังไม่ได้ทำ

## API (OpenAPI)

- สัญญาของ API ทั้งหมดอยู่ที่ [openapi.yaml](openapi.yaml) ตกลงกับหน้าบ้านที่ไฟล์นี้ก่อนเขียน route
- เพิ่ม / เปลี่ยน endpoint: แก้ `openapi.yaml` และ type ใน `shared/src/` ใน PR เดียวกับโค้ด
- เปิดดูแบบหน้าเว็บ: ติดตั้ง extension "OpenAPI (Swagger) Editor" ใน VS Code แล้วกดไอคอน preview
  หรือคัดลอกทั้งไฟล์ไปวางใน https://editor.swagger.io

## Resource ที่รองรับ

- `courses`: ดูวิชาที่ลงทะเบียน, สร้าง/แก้ไข/ลบวิชา, จัดการ enrollment และนำเข้ารายชื่อนักศึกษาด้วย CSV
- `courses/:courseId/groups`: CRUD กลุ่ม, จำกัด `maxMembers`, ย้าย/นำสมาชิกออกโดยเก็บ `leftAt`
- `courses/:courseId/rounds/:roundId/submission`: GET แบบฟอร์มคำถามพร้อม rubric/สมาชิก และ PUT บันทึก draft
- CSV ใช้คอลัมน์ `studentId,cmuAccount,firstnameTh,lastnameTh` โดย `firstnameEn,lastnameEn` เป็น optional
  รองรับ UTF-8 BOM และ preview/confirm; confirm ครอบด้วย transaction และรายงานข้อผิดพลาดเป็นรายแถว

## Tests

- Unit tests: `pnpm --filter @collab/backend test`
- PostgreSQL integration test เปิดเมื่อกำหนด `TEST_DATABASE_URL`; ใช้ฐานข้อมูลทดสอบแยกต่างหาก
  และ migrate ก่อนรันด้วย `pnpm --filter @collab/db run migrate`
- `tests/factories.ts` มี factory สำหรับผู้ใช้/วิชา และ `loginAsRole` สำหรับสร้าง session ตามบทบาทในวิชา

แก้ตารางใน DB ดู [db/README.md](../db/README.md)

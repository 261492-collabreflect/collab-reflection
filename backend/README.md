# Backend

API ด้วย Express + zod เปิดที่ http://localhost:3001/api (วิธีรันดู [README หน้าแรก](../README.md))

## โครงสร้าง

```
src/
  index.ts              เปิด server + ต่อ DB
  app.ts                middleware และ mount router ทั้งหมด
  env.ts                อ่าน/ตรวจค่าใน .env
  routes/               หนึ่ง resource = หนึ่งไฟล์
  middlewares/          error handler, requireAdmin
  lib/http.ts           ok() และ HttpError
tests/                  test ด้วย vitest + supertest
```

## ข้อตกลง

- ทุก route อยู่ใต้ `/api` หนึ่ง resource = หนึ่งไฟล์ใน `src/routes/` แล้ว mount ใน `src/app.ts`
  ก็อปแบบจาก [src/routes/users.ts](src/routes/users.ts)
- สำเร็จตอบ `{ msg, data }` ด้วย `ok(res, data)` / error ตอบ `{ message, type }`
- ตรวจ input ด้วย zod (`schema.parse(req.body)`) ผิดจะได้ 400 เอง
- error ที่ต้องการ status: `throw new HttpError(404, "ไม่พบ...")` ข้อความภาษาไทย หน้าบ้านแสดงได้เลย
- ส่งออกตาม type ใน `@collab/shared` ไม่ส่ง row ของ DB ตรงๆ
- route ที่ต้องเป็นแอดมินทั้งระบบ: `requireAdmin` (ใช้ได้จริงเมื่อทำระบบ login แล้ว)
- บทบาทในวิชา (อาจารย์ / นักศึกษา) อยู่ที่ตาราง `enrollments` ไม่ใช่ที่ `users`
- ห้าม log ข้อความ error ของ DB (มีค่าที่ผู้ใช้ส่งมาปนอยู่)
- test อยู่ใน `tests/` ดูแบบที่ [tests/app.test.ts](tests/app.test.ts) รันด้วย `pnpm --filter @collab/backend test`

## API (OpenAPI)

- สัญญาของ API ทั้งหมดอยู่ที่ [openapi.yaml](openapi.yaml) ตกลงกับหน้าบ้านที่ไฟล์นี้ก่อนเขียน route
- เพิ่ม / เปลี่ยน endpoint: แก้ `openapi.yaml` และ type ใน `shared/src/` ใน PR เดียวกับโค้ด
- เปิดดูแบบหน้าเว็บ: ติดตั้ง extension "OpenAPI (Swagger) Editor" ใน VS Code แล้วกดไอคอน preview
  หรือคัดลอกทั้งไฟล์ไปวางใน https://editor.swagger.io

แก้ตารางใน DB ดู [db/README.md](../db/README.md)

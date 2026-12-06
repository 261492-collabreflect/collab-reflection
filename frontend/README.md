# Frontend

หน้าเว็บด้วย React + Vite + Tailwind เปิดที่ http://localhost:5173 (วิธีรันดู [README หน้าแรก](../README.md))
ตอน dev ทุก request ที่ขึ้นต้นด้วย `/api` จะถูกส่งต่อไปหลังบ้านที่พอร์ต 3001 ให้เอง

## โครงสร้าง

```
src/
  App.tsx               route ทั้งหมด
  pages/                หนึ่งหน้า = หนึ่งไฟล์ (หน้าแอดมินอยู่ใน pages/admin/)
  components/           ส่วนที่ใช้ซ้ำ (layout อยู่ใน components/layout/)
  hooks/                ดึงข้อมูลจาก API (TanStack Query)
  lib/                  api.ts (axios), query-keys.ts
  index.css             Tailwind + สีของเว็บ
tests/                  test ด้วย vitest
```

## ข้อตกลง

- route อยู่ใน [src/App.tsx](src/App.tsx) หน้าแอดมินอยู่ใต้ `/admin`
- ดึงข้อมูลผ่าน hook ใน `src/hooks/` (TanStack Query) key อยู่ใน `src/lib/query-keys.ts`
  ห้าม `useEffect` + `api.get` ในหน้าเอง ดูแบบที่ [src/hooks/useUsers.ts](src/hooks/useUsers.ts)
- type ของข้อมูลจาก API import จาก `@collab/shared` ไม่ต้องเขียนเอง
- แสดง error ด้วย `getErrorMessage(err)` จาก `src/lib/api.ts`
- import ใน src ใช้ `@/` เช่น `import { api } from "@/lib/api"`
- สีใช้ token ใน `src/index.css` (`bg-primary`, `text-muted-foreground`) ไม่ใส่สี hex ตรงๆ
- เปิด React Compiler ไว้แล้ว ไม่ต้องใส่ `useMemo` / `useCallback` เอง

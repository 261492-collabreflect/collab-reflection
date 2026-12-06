# build จาก root ของ repo: docker compose ทำให้เอง (pnpm stack:up)
FROM node:24-alpine
RUN npm install -g pnpm@11
WORKDIR /app

# ติดตั้ง dependency ก่อน (cache ไว้ ถ้าแก้แค่โค้ดจะไม่ต้องติดตั้งใหม่)
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json ./
COPY backend/package.json backend/
COPY db/package.json db/
COPY shared/package.json shared/
# cache mount = เก็บ package ที่โหลดแล้วไว้ใช้รอบหน้า, ลดการโหลดพร้อมกันกันเน็ตใน Docker timeout
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --filter "@collab/backend..." \
    --network-concurrency=4 --config.fetch-timeout=300000 --config.fetch-retries=5

COPY shared shared
COPY db db
COPY backend backend

ENV NODE_ENV=production
EXPOSE 3001
# ใช้ migration ที่ยังไม่ได้ใช้ก่อน แล้วค่อยเปิด server
CMD ["sh", "-c", "pnpm --filter @collab/db run migrate && pnpm --filter @collab/backend run start"]

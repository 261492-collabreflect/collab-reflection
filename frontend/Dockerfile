# build จาก root ของ repo: docker compose ทำให้เอง (pnpm stack:up)
FROM node:24-alpine AS build
RUN npm install -g pnpm@11
WORKDIR /app

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json ./
COPY frontend/package.json frontend/
COPY shared/package.json shared/
# cache mount = เก็บ package ที่โหลดแล้วไว้ใช้รอบหน้า, ลดการโหลดพร้อมกันกันเน็ตใน Docker timeout
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --filter "@collab/frontend..." \
    --network-concurrency=4 --config.fetch-timeout=300000 --config.fetch-retries=5

COPY shared shared
COPY frontend frontend
RUN pnpm --filter @collab/frontend run build

# เสิร์ฟไฟล์ที่ build แล้วด้วย nginx และส่ง /api ต่อไป backend
FROM nginx:stable-alpine
COPY frontend/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/frontend/dist /usr/share/nginx/html
EXPOSE 80

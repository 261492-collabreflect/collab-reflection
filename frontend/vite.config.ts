import { fileURLToPath } from "node:url";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] }), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: {
    // OAuth callback (ถ้าใช้ CMU OAuth) ลงทะเบียนกับพอร์ตนี้ ห้ามย้ายเอง
    port: 5173,
    strictPort: true,
    // /api/* ส่งต่อไป backend (backend mount ทุก route ไว้ใต้ /api อยู่แล้ว)
    proxy: {
      "/api": { target: "http://localhost:3001", changeOrigin: true },
    },
  },
});

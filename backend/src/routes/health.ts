import { sql, type Db } from "@collab/db";
import type { HealthData } from "@collab/shared";
import { Router } from "express";
import { ok } from "../lib/http.ts";

export function healthRouter(db: Db) {
  const router = Router();

  // GET /api/health  เช็คว่า backend กับ DB ทำงาน
  router.get("/", async (_req, res) => {
    let dbStatus: HealthData["db"] = "up";
    try {
      await db.execute(sql`select 1`);
    } catch {
      dbStatus = "down";
    }
    ok<HealthData>(res, { status: "ok", db: dbStatus, time: new Date().toISOString() });
  });

  return router;
}

import { useHealth } from "@/hooks/useHealth";
import { getErrorMessage } from "@/lib/api";

function Row({ label, ok, text }: { label: string; ok: boolean; text: string }) {
  return (
    <li className="flex items-center justify-between gap-4 py-3">
      <span>{label}</span>
      <span className={ok ? "font-medium text-success" : "font-medium text-danger"}>{text}</span>
    </li>
  );
}

export default function HomePage() {
  const health = useHealth();

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Collab Reflection</h1>
        <p className="text-muted-foreground">
          หน้านี้ใช้เช็คว่า frontend ต่อ backend และ DB ได้ ลบทิ้งได้เมื่อเริ่มทำหน้าจริง
        </p>
      </div>

      <div className="max-w-md rounded-xl border border-border bg-card px-5">
        {health.isPending ? (
          <p className="py-3 text-muted-foreground">กำลังเช็ค...</p>
        ) : health.isError ? (
          <ul className="divide-y divide-border">
            <Row label="Frontend" ok text="ทำงาน" />
            <Row label="Backend" ok={false} text={getErrorMessage(health.error)} />
          </ul>
        ) : (
          <ul className="divide-y divide-border">
            <Row label="Frontend" ok text="ทำงาน" />
            <Row label="Backend" ok text="ทำงาน" />
            <Row
              label="Database"
              ok={health.data.db === "up"}
              text={health.data.db === "up" ? "เชื่อมต่อได้" : "เชื่อมต่อไม่ได้"}
            />
          </ul>
        )}
      </div>
    </section>
  );
}

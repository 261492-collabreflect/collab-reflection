import { useUsers } from "@/hooks/useUsers";
import { getErrorMessage } from "@/lib/api";

const roleLabel = { student: "นักศึกษา", instructor: "อาจารย์", admin: "แอดมิน" } as const;

export default function AdminHomePage() {
  const users = useUsers();

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">แอดมิน</h1>
        <p className="text-muted-foreground">ตัวอย่างหน้าแอดมิน: รายชื่อผู้ใช้จาก GET /api/users</p>
      </div>

      {users.isPending && <p className="text-muted-foreground">กำลังโหลด...</p>}
      {users.isError && <p className="text-danger">{getErrorMessage(users.error)}</p>}
      {users.isSuccess && users.data.length === 0 && (
        <p className="text-muted-foreground">ยังไม่มีผู้ใช้ ลองรัน pnpm db:seed</p>
      )}
      {users.isSuccess && users.data.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted text-muted-foreground">
              <tr>
                <th className="px-4 py-2 font-medium">ชื่อ</th>
                <th className="px-4 py-2 font-medium">CMU account</th>
                <th className="px-4 py-2 font-medium">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.data.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-2">{u.name}</td>
                  <td className="px-4 py-2">{u.cmuAccount}</td>
                  <td className="px-4 py-2">{roleLabel[u.role]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

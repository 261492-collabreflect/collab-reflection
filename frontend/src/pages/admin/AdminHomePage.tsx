import type { AccountType, UserDto } from "@collab/shared";
import { useUsers } from "@/hooks/useUsers";
import { getErrorMessage } from "@/lib/api";

const accountTypeLabel: Record<AccountType, string> = {
  StdAcc: "นักศึกษา",
  MISEmpAcc: "บุคลากร",
};

function fullName(u: UserDto) {
  const th = [u.firstnameTh, u.lastnameTh].filter(Boolean).join(" ");
  const en = [u.firstnameEn, u.lastnameEn].filter(Boolean).join(" ");
  return th || en || "-";
}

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
                <th className="px-4 py-2 font-medium">รหัสนักศึกษา</th>
                <th className="px-4 py-2 font-medium">ประเภทบัญชี</th>
                <th className="px-4 py-2 font-medium">แอดมิน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.data.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-2">{fullName(u)}</td>
                  <td className="px-4 py-2">{u.cmuAccount}</td>
                  <td className="px-4 py-2">{u.studentId ?? "-"}</td>
                  <td className="px-4 py-2">
                    {u.accountType ? accountTypeLabel[u.accountType] : "-"}
                  </td>
                  <td className="px-4 py-2">{u.isAdmin ? "ใช่" : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

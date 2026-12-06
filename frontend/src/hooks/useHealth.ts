import type { HealthData } from "@collab/shared";
import { useQuery } from "@tanstack/react-query";
import { getData } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

// แบบของ hook ดึงข้อมูล: หน้าใช้ hook นี้ ห้าม useEffect + api.get ในหน้าเอง
export function useHealth() {
  return useQuery({
    queryKey: queryKeys.health,
    queryFn: () => getData<HealthData>("/health"),
  });
}

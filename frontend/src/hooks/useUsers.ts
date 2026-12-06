import type { UserDto } from "@collab/shared";
import { useQuery } from "@tanstack/react-query";
import { getData } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export function useUsers() {
  return useQuery({
    queryKey: queryKeys.users,
    queryFn: () => getData<UserDto[]>("/users"),
  });
}

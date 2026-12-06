// key ของ TanStack Query รวมไว้ที่เดียว จะได้ invalidate ถูกตัว
export const queryKeys = {
  health: ["health"] as const,
  users: ["users"] as const,
  user: (id: string) => ["users", id] as const,
};

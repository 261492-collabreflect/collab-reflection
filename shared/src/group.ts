export type GroupDto = {
  id: string;
  courseId: string;
  name: string;
  maxMembers: number | null;
  contractText: string | null;
  createdAt: string;
};

export type GroupPeerDto = {
  userId: string;
  studentId: string | null;
  firstnameTh: string | null;
  lastnameTh: string | null;
};

export type GroupMemberDto = GroupPeerDto & {
  joinedAt: string;
};

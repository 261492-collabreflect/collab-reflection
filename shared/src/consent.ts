/** GET /api/consents/me และ POST /api/consents */
export type ConsentStatusDto = {
  /** เวอร์ชันนโยบายปัจจุบัน */
  policyVersion: string;
  accepted: boolean;
  acceptedAt: string | null;
};

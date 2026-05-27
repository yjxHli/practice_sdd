export interface ApprovalDTO {
  id: string;
  applicationId: string;
  approverId: string | null;
  status: string;
  comment: string | null;
  createdAt: Date;
  updatedAt: Date;
}

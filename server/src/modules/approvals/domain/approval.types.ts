export enum ApprovalStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export interface InterviewApproval {
  id: string;
  applicationId: string;
  approverId: string;
  status: ApprovalStatus;
  comment: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export function createApproval(props: {
  id: string;
  applicationId: string;
  approverId: string;
  status?: ApprovalStatus;
  comment?: string;
  createdAt?: Date;
}): InterviewApproval {
  return {
    id: props.id,
    applicationId: props.applicationId,
    approverId: props.approverId,
    status: props.status ?? ApprovalStatus.PENDING,
    comment: props.comment ?? null,
    createdAt: props.createdAt ?? new Date(),
    updatedAt: new Date(),
  };
}

export function canApprove(approval: InterviewApproval): boolean {
  return approval.status === ApprovalStatus.PENDING;
}

export function canReject(approval: InterviewApproval): boolean {
  return approval.status === ApprovalStatus.PENDING;
}

export function hasActiveApproval(existingApprovals: InterviewApproval[]): boolean {
  return existingApprovals.some(a => a.status === ApprovalStatus.PENDING);
}

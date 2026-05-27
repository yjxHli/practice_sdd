import { InterviewApproval, ApprovalStatus } from './approval.types';

export interface IInterviewApprovalRepository {
  findById(id: string): Promise<InterviewApproval | null>;
  findByApplication(applicationId: string): Promise<InterviewApproval[]>;
  findPendingByApprover(approverId: string, page?: number, pageSize?: number): Promise<{ items: InterviewApproval[]; total: number }>;
  save(approval: InterviewApproval): Promise<void>;
  updateStatus(id: string, status: ApprovalStatus, comment?: string): Promise<void>;
}

import { Injectable, Inject } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { IInterviewApprovalRepository } from '@/modules/approvals/domain/approval.repository.interface';
import { IApplicationRepository } from '@/modules/applications/domain/application.repository.interface';
import {
  ApprovalStatus,
  createApproval,
  canApprove,
  canReject,
  hasActiveApproval,
} from '@/modules/approvals/domain/approval.types';
import type { InterviewApproval } from '@/modules/approvals/domain/approval.types';
import { ApplicationStatus } from '@/modules/applications/domain/application.types';
import type { ApprovalDTO } from './approval.dto';

function toApprovalDTO(approval: InterviewApproval): ApprovalDTO {
  return {
    id: approval.id,
    applicationId: approval.applicationId,
    approverId: approval.approverId,
    status: approval.status,
    comment: approval.comment,
    createdAt: approval.createdAt,
    updatedAt: approval.updatedAt,
  };
}

@Injectable()
export class ApprovalUseCase {
  constructor(
    @Inject(DI_TOKENS.APPROVAL_REPOSITORY) private readonly approvalRepo: IInterviewApprovalRepository,
    @Inject(DI_TOKENS.APPLICATION_REPOSITORY) private readonly appRepo: IApplicationRepository,
  ) {}

  async createApproval(applicationId: string, hrId: string): Promise<ApprovalDTO> {
    const application = await this.appRepo.findById(applicationId);
    if (!application) {
      throw new Error('Application not found');
    }

    if (application.status !== ApplicationStatus.INTERVIEW_PASSED) {
      throw new Error('Application is not in INTERVIEW_PASSED state');
    }

    const existingApprovals = await this.approvalRepo.findByApplication(applicationId);
    if (hasActiveApproval(existingApprovals)) {
      throw new Error('An active PENDING approval already exists for this application');
    }

    const approval = createApproval({
      id: randomUUID(),
      applicationId,
      approverId: hrId,
    });

    await this.approvalRepo.save(approval);

    return toApprovalDTO(approval);
  }

  async getPendingApprovals(page: number, pageSize: number): Promise<{ items: ApprovalDTO[]; total: number }> {
    const result = await this.approvalRepo.findPendingByApprover('', page, pageSize);

    return {
      items: result.items.map(toApprovalDTO),
      total: result.total,
    };
  }

  async approve(approvalId: string, adminId: string): Promise<void> {
    const approval = await this.approvalRepo.findById(approvalId);
    if (!approval) {
      throw new Error('Approval not found');
    }

    if (!canApprove(approval)) {
      throw new Error('Approval is not in PENDING status');
    }

    await this.approvalRepo.updateStatus(approvalId, ApprovalStatus.APPROVED);
  }

  async reject(approvalId: string, adminId: string): Promise<void> {
    const approval = await this.approvalRepo.findById(approvalId);
    if (!approval) {
      throw new Error('Approval not found');
    }

    if (!canReject(approval)) {
      throw new Error('Approval is not in PENDING status');
    }

    await this.approvalRepo.updateStatus(approvalId, ApprovalStatus.REJECTED);
  }
}

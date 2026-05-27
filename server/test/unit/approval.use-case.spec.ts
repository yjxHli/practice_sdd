import { ApprovalUseCase } from '@/modules/approvals/application/approval.use-case';
import { ApprovalDTO } from '@/modules/approvals/application/approval.dto';
import { IInterviewApprovalRepository } from '@/modules/approvals/domain/approval.repository.interface';
import { IApplicationRepository } from '@/modules/applications/domain/application.repository.interface';
import {
  ApprovalStatus,
  InterviewApproval,
  createApproval,
} from '@/modules/approvals/domain/approval.types';
import {
  ApplicationStatus,
  Application,
  createApplication,
} from '@/modules/applications/domain/application.types';

function makeApplication(overrides: Partial<Application> = {}): Application {
  return createApplication({
    id: 'app-1',
    candidateId: 'cand-1',
    jobId: 'job-1',
    companyId: 'comp-1',
    resumeId: 'res-1',
    status: ApplicationStatus.INTERVIEW_PASSED,
    ...overrides,
  });
}

function makeApproval(overrides: {
  id?: string;
  applicationId?: string;
  approverId?: string;
  status?: ApprovalStatus;
  comment?: string | null;
  createdAt?: Date;
} = {}): InterviewApproval {
  const approval = createApproval({
    id: overrides.id ?? 'apv-1',
    applicationId: overrides.applicationId ?? 'app-1',
    approverId: overrides.approverId ?? 'hr-1',
    status: overrides.status,
    comment: overrides.comment ?? undefined,
    createdAt: overrides.createdAt,
  });
  return approval;
}

describe('ApprovalUseCase', () => {
  let useCase: ApprovalUseCase;
  let approvalRepo: jest.Mocked<IInterviewApprovalRepository>;
  let appRepo: jest.Mocked<IApplicationRepository>;

  beforeEach(() => {
    approvalRepo = {
      findById: jest.fn(),
      findByApplication: jest.fn(),
      findPendingByApprover: jest.fn(),
      save: jest.fn(),
      updateStatus: jest.fn(),
    } as jest.Mocked<IInterviewApprovalRepository>;

    appRepo = {
      findById: jest.fn(),
      findByCandidate: jest.fn(),
      findByCompany: jest.fn(),
      findByJobAndCandidate: jest.fn(),
      save: jest.fn(),
      updateStatus: jest.fn(),
      bulkSoftDeleteByCompany: jest.fn(),
    } as jest.Mocked<IApplicationRepository>;

    useCase = new ApprovalUseCase(approvalRepo, appRepo);
  });

  describe('createApproval', () => {
    it('should create a PENDING approval', async () => {
      appRepo.findById.mockResolvedValue(makeApplication({ status: ApplicationStatus.INTERVIEW_PASSED }));
      approvalRepo.findByApplication.mockResolvedValue([]);

      const result = await useCase.createApproval('app-1', 'hr-1');

      expect(appRepo.findById).toHaveBeenCalledWith('app-1');
      expect(approvalRepo.findByApplication).toHaveBeenCalledWith('app-1');
      expect(approvalRepo.save).toHaveBeenCalledTimes(1);
      const saved = approvalRepo.save.mock.calls[0][0] as InterviewApproval;
      expect(saved.applicationId).toBe('app-1');
      expect(saved.approverId).toBe('hr-1');
      expect(saved.status).toBe(ApprovalStatus.PENDING);
      expect(result.status).toBe('PENDING');
      expect(result.applicationId).toBe('app-1');
    });

    it('should throw if an active PENDING approval already exists for this application', async () => {
      appRepo.findById.mockResolvedValue(makeApplication({ status: ApplicationStatus.INTERVIEW_PASSED }));
      approvalRepo.findByApplication.mockResolvedValue([
        makeApproval({ id: 'apv-1', status: ApprovalStatus.PENDING }),
      ]);

      await expect(useCase.createApproval('app-1', 'hr-1')).rejects.toThrow(
        'An active PENDING approval already exists for this application',
      );
    });

    it('should throw if application not in INTERVIEW_PASSED state', async () => {
      appRepo.findById.mockResolvedValue(makeApplication({ status: ApplicationStatus.INTERVIEW_INVITED }));

      await expect(useCase.createApproval('app-1', 'hr-1')).rejects.toThrow(
        'Application is not in INTERVIEW_PASSED state',
      );
    });

    it('should throw if application not found', async () => {
      appRepo.findById.mockResolvedValue(null);

      await expect(useCase.createApproval('nonexistent', 'hr-1')).rejects.toThrow('Application not found');
    });
  });

  describe('getPendingApprovals', () => {
    it('should return paginated list of PENDING approvals', async () => {
      const apv1 = makeApproval({ id: 'apv-1', status: ApprovalStatus.PENDING });
      const apv2 = makeApproval({ id: 'apv-2', status: ApprovalStatus.PENDING });
      approvalRepo.findPendingByApprover.mockResolvedValue({ items: [apv1, apv2], total: 2 });

      const result = await useCase.getPendingApprovals(1, 10);

      expect(approvalRepo.findPendingByApprover).toHaveBeenCalledWith('', 1, 10);
      expect(result.total).toBe(2);
      expect(result.items).toHaveLength(2);
      expect(result.items[0].id).toBe('apv-1');
      expect(result.items[0].status).toBe('PENDING');
      expect(result.items[1].id).toBe('apv-2');
      expect(result.items[1].status).toBe('PENDING');
    });

    it('should return empty list when no pending approvals', async () => {
      approvalRepo.findPendingByApprover.mockResolvedValue({ items: [], total: 0 });

      const result = await useCase.getPendingApprovals(1, 10);

      expect(result.items).toHaveLength(0);
      expect(result.total).toBe(0);
    });
  });

  describe('approve', () => {
    it('should approve a PENDING approval', async () => {
      approvalRepo.findById.mockResolvedValue(makeApproval({
        id: 'apv-1',
        status: ApprovalStatus.PENDING,
      }));

      await useCase.approve('apv-1', 'admin-1');

      expect(approvalRepo.findById).toHaveBeenCalledWith('apv-1');
      expect(approvalRepo.updateStatus).toHaveBeenCalledWith('apv-1', ApprovalStatus.APPROVED);
    });

    it('should throw if already APPROVED', async () => {
      approvalRepo.findById.mockResolvedValue(makeApproval({
        id: 'apv-1',
        status: ApprovalStatus.APPROVED,
      }));

      await expect(useCase.approve('apv-1', 'admin-1')).rejects.toThrow(
        'Approval is not in PENDING status',
      );
    });

    it('should throw if already REJECTED', async () => {
      approvalRepo.findById.mockResolvedValue(makeApproval({
        id: 'apv-1',
        status: ApprovalStatus.REJECTED,
      }));

      await expect(useCase.approve('apv-1', 'admin-1')).rejects.toThrow(
        'Approval is not in PENDING status',
      );
    });

    it('should throw if approval not found', async () => {
      approvalRepo.findById.mockResolvedValue(null);

      await expect(useCase.approve('nonexistent', 'admin-1')).rejects.toThrow('Approval not found');
    });
  });

  describe('reject', () => {
    it('should reject a PENDING approval', async () => {
      approvalRepo.findById.mockResolvedValue(makeApproval({
        id: 'apv-1',
        status: ApprovalStatus.PENDING,
      }));

      await useCase.reject('apv-1', 'admin-1');

      expect(approvalRepo.findById).toHaveBeenCalledWith('apv-1');
      expect(approvalRepo.updateStatus).toHaveBeenCalledWith('apv-1', ApprovalStatus.REJECTED);
    });

    it('should throw if already APPROVED', async () => {
      approvalRepo.findById.mockResolvedValue(makeApproval({
        id: 'apv-1',
        status: ApprovalStatus.APPROVED,
      }));

      await expect(useCase.reject('apv-1', 'admin-1')).rejects.toThrow(
        'Approval is not in PENDING status',
      );
    });

    it('should throw if already REJECTED', async () => {
      approvalRepo.findById.mockResolvedValue(makeApproval({
        id: 'apv-1',
        status: ApprovalStatus.REJECTED,
      }));

      await expect(useCase.reject('apv-1', 'admin-1')).rejects.toThrow(
        'Approval is not in PENDING status',
      );
    });

    it('should throw if approval not found', async () => {
      approvalRepo.findById.mockResolvedValue(null);

      await expect(useCase.reject('nonexistent', 'admin-1')).rejects.toThrow('Approval not found');
    });
  });
});

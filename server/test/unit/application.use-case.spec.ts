import { ApplicationUseCase } from '@/modules/applications/application/application.use-case';
import { ApplicationStatus, createApplication } from '@/modules/applications/domain/application.types';
import { createTimelineEntry } from '@/modules/applications/domain/timeline.types';
import { JobStatus, JobType, SalaryRange, createJob } from '@/modules/jobs/domain/job.types';
import { CompanyStatus, CompanyName, createCompany } from '@/modules/companies/domain/company.types';
import { createResume } from '@/modules/resumes/domain/resume.types';
import { NotificationType } from '@/modules/notifications/domain/notification.types';
import { ApprovalStatus, createApproval } from '@/modules/approvals/domain/approval.types';

const makeResume = (overrides?: Record<string, unknown>) =>
  createResume({
    id: 'resume-1',
    userId: 'candidate-1',
    name: 'My Resume',
    basicInfo: { name: 'John' },
    educations: [{ school: 'MIT', degree: 'BACHELOR' as const, major: 'CS', startDate: '2020-01' }],
    skills: ['TypeScript'],
    workExperiences: [{ company: 'Foo', title: 'Dev', startDate: '2023-01' }],
    projects: [{ name: 'Project', role: 'Dev', startDate: '2024-01' }],
    jobIntention: { industry: 'IT', city: 'NY' },
    attachment: 'resume.pdf',
    ...overrides,
  });

const makeApp = (overrides?: Partial<ReturnType<typeof createApplication>>) =>
  createApplication({
    id: 'app-1',
    candidateId: 'candidate-1',
    jobId: 'job-1',
    companyId: 'company-1',
    resumeId: 'resume-1',
    ...overrides,
  });

const makeTimelineEntry = (overrides?: { id?: string; applicationId?: string; toStatus?: ApplicationStatus; fromStatus?: ApplicationStatus | null; operatorId?: string; remark?: string; createdAt?: Date }) =>
  createTimelineEntry({
    id: 'tl-1',
    applicationId: 'app-1',
    toStatus: ApplicationStatus.APPLIED,
    ...overrides,
  });

describe('ApplicationUseCase', () => {
  let useCase: ApplicationUseCase;

  const mockAppRepo = {
    findById: jest.fn(),
    findByCandidate: jest.fn(),
    findByCompany: jest.fn(),
    findByJobAndCandidate: jest.fn(),
    save: jest.fn(),
    updateStatus: jest.fn(),
    bulkSoftDeleteByCompany: jest.fn(),
  };

  const mockTimelineRepo = {
    findByApplication: jest.fn(),
    save: jest.fn(),
  };

  const mockJobRepo = {
    findById: jest.fn(),
    findByCompany: jest.fn(),
    findAllActive: jest.fn(),
    save: jest.fn(),
    updateStatus: jest.fn(),
    deactivateByCompany: jest.fn(),
  };

  const mockCompanyRepo = {
    findById: jest.fn(),
    findByName: jest.fn(),
    findAll: jest.fn(),
    save: jest.fn(),
    updateStatus: jest.fn(),
  };

  const mockResumeRepo = {
    findById: jest.fn(),
    findByUser: jest.fn(),
    findDefault: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
    unsetDefaultByUser: jest.fn(),
  };

  const mockNotifRepo = {
    findByReceiver: jest.fn(),
    countUnread: jest.fn(),
    save: jest.fn(),
    markRead: jest.fn(),
    markAllRead: jest.fn(),
  };

  const mockApprovalRepo = {
    findById: jest.fn(),
    findByApplication: jest.fn(),
    findPendingByApprover: jest.fn(),
    save: jest.fn(),
    updateStatus: jest.fn(),
  };

  const mockCompletenessService = {
    isResumeComplete: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new ApplicationUseCase(
      mockAppRepo as any,
      mockTimelineRepo as any,
      mockJobRepo as any,
      mockCompanyRepo as any,
      mockResumeRepo as any,
      mockNotifRepo as any,
      mockApprovalRepo as any,
      mockCompletenessService as any,
    );
  });

  describe('submitApplication', () => {
    const dto = { jobId: 'job-1', resumeId: 'resume-1' };
    const candidateId = 'candidate-1';

    it('should create application, timeline entry, and send notification on success', async () => {
      const resume = makeResume();
      const job = createJob({
        id: 'job-1',
        companyId: 'company-1',
        title: 'Engineer',
        type: JobType.FULL_TIME,
        salary: new SalaryRange(10000, 20000),
        description: 'desc',
        headcount: 1,
        status: JobStatus.ACTIVE,
      });
      const company = createCompany({
        id: 'company-1',
        name: new CompanyName('Test Corp'),
        status: CompanyStatus.ACTIVE,
      });

      mockResumeRepo.findById.mockResolvedValue(resume);
      mockCompletenessService.isResumeComplete.mockReturnValue(true);
      mockJobRepo.findById.mockResolvedValue(job);
      mockCompanyRepo.findById.mockResolvedValue(company);
      mockAppRepo.findByJobAndCandidate.mockResolvedValue(null);
      mockAppRepo.save.mockResolvedValue(undefined);
      mockTimelineRepo.save.mockResolvedValue(undefined);
      mockNotifRepo.save.mockResolvedValue(undefined);

      const result = await useCase.submitApplication(candidateId, dto);

      expect(mockResumeRepo.findById).toHaveBeenCalledWith('resume-1');
      expect(mockCompletenessService.isResumeComplete).toHaveBeenCalledWith(resume);
      expect(mockJobRepo.findById).toHaveBeenCalledWith('job-1');
      expect(mockCompanyRepo.findById).toHaveBeenCalledWith('company-1');
      expect(mockAppRepo.findByJobAndCandidate).toHaveBeenCalledWith('job-1', candidateId);
      expect(mockAppRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          candidateId,
          jobId: 'job-1',
          companyId: 'company-1',
          resumeId: 'resume-1',
          status: ApplicationStatus.APPLIED,
        }),
      );
      expect(mockTimelineRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          applicationId: expect.any(String),
          toStatus: ApplicationStatus.APPLIED,
          operatorId: candidateId,
        }),
      );
      expect(mockNotifRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          receiverId: 'company-1',
          type: NotificationType.APPLICATION_SUBMITTED,
        }),
      );
      expect(result.status).toBe(ApplicationStatus.APPLIED);
      expect(result.candidateId).toBe(candidateId);
      expect(result.jobId).toBe('job-1');
    });

    it('should reject duplicate application for same candidate and job', async () => {
      const resume = makeResume();
      const existing = makeApp();
      mockResumeRepo.findById.mockResolvedValue(resume);
      mockCompletenessService.isResumeComplete.mockReturnValue(true);
      mockAppRepo.findByJobAndCandidate.mockResolvedValue(existing);

      await expect(useCase.submitApplication(candidateId, dto)).rejects.toThrow('already applied');
    });

    it('should reject if resume completeness is below 80%', async () => {
      const resume = makeResume();
      mockResumeRepo.findById.mockResolvedValue(resume);
      mockCompletenessService.isResumeComplete.mockReturnValue(false);

      await expect(useCase.submitApplication(candidateId, dto)).rejects.toThrow('Resume is not complete');
    });

    it('should reject if resume is not found', async () => {
      mockResumeRepo.findById.mockResolvedValue(null);

      await expect(useCase.submitApplication(candidateId, dto)).rejects.toThrow('Resume not found');
    });

    it('should reject if job is INACTIVE', async () => {
      const resume = makeResume();
      const job = createJob({
        id: 'job-1',
        companyId: 'company-1',
        title: 'Engineer',
        type: JobType.FULL_TIME,
        salary: new SalaryRange(10000, 20000),
        description: 'desc',
        headcount: 1,
        status: JobStatus.INACTIVE,
      });

      mockResumeRepo.findById.mockResolvedValue(resume);
      mockCompletenessService.isResumeComplete.mockReturnValue(true);
      mockAppRepo.findByJobAndCandidate.mockResolvedValue(null);
      mockJobRepo.findById.mockResolvedValue(job);

      await expect(useCase.submitApplication(candidateId, dto)).rejects.toThrow('Job is not active');
    });

    it('should reject if job is not found', async () => {
      const resume = makeResume();
      mockResumeRepo.findById.mockResolvedValue(resume);
      mockCompletenessService.isResumeComplete.mockReturnValue(true);
      mockAppRepo.findByJobAndCandidate.mockResolvedValue(null);
      mockJobRepo.findById.mockResolvedValue(null);

      await expect(useCase.submitApplication(candidateId, dto)).rejects.toThrow('Job not found');
    });

    it('should reject if company is DISABLED', async () => {
      const resume = makeResume();
      const job = createJob({
        id: 'job-1',
        companyId: 'company-1',
        title: 'Engineer',
        type: JobType.FULL_TIME,
        salary: new SalaryRange(10000, 20000),
        description: 'desc',
        headcount: 1,
        status: JobStatus.ACTIVE,
      });
      const company = createCompany({
        id: 'company-1',
        name: new CompanyName('Test Corp'),
        status: CompanyStatus.DISABLED,
      });

      mockResumeRepo.findById.mockResolvedValue(resume);
      mockCompletenessService.isResumeComplete.mockReturnValue(true);
      mockAppRepo.findByJobAndCandidate.mockResolvedValue(null);
      mockJobRepo.findById.mockResolvedValue(job);
      mockCompanyRepo.findById.mockResolvedValue(company);

      await expect(useCase.submitApplication(candidateId, dto)).rejects.toThrow('Company is disabled');
    });

    it('should reject if company is not found', async () => {
      const resume = makeResume();
      const job = createJob({
        id: 'job-1',
        companyId: 'company-1',
        title: 'Engineer',
        type: JobType.FULL_TIME,
        salary: new SalaryRange(10000, 20000),
        description: 'desc',
        headcount: 1,
        status: JobStatus.ACTIVE,
      });

      mockResumeRepo.findById.mockResolvedValue(resume);
      mockCompletenessService.isResumeComplete.mockReturnValue(true);
      mockAppRepo.findByJobAndCandidate.mockResolvedValue(null);
      mockJobRepo.findById.mockResolvedValue(job);
      mockCompanyRepo.findById.mockResolvedValue(null);

      await expect(useCase.submitApplication(candidateId, dto)).rejects.toThrow('Company not found');
    });
  });

  describe('markAsViewed', () => {
    const applicationId = 'app-1';
    const hrId = 'hr-1';
    const companyId = 'company-1';

    it('should mark application as VIEWED when HR is from same company', async () => {
      const app = makeApp({ status: ApplicationStatus.APPLIED });
      mockAppRepo.findById.mockResolvedValue(app);
      mockAppRepo.updateStatus.mockResolvedValue(undefined);
      mockTimelineRepo.save.mockResolvedValue(undefined);

      await useCase.markAsViewed(applicationId, hrId, companyId);

      expect(mockAppRepo.findById).toHaveBeenCalledWith(applicationId);
      expect(mockAppRepo.updateStatus).toHaveBeenCalledWith(applicationId, ApplicationStatus.VIEWED);
      expect(mockTimelineRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          applicationId,
          fromStatus: ApplicationStatus.APPLIED,
          toStatus: ApplicationStatus.VIEWED,
          operatorId: hrId,
        }),
      );
    });

    it('should throw if HR is from a different company', async () => {
      const app = makeApp({ companyId: 'other-company', status: ApplicationStatus.APPLIED });
      mockAppRepo.findById.mockResolvedValue(app);

      await expect(useCase.markAsViewed(applicationId, hrId, companyId)).rejects.toThrow('HR does not belong to this company');
    });

    it('should throw if application is not found', async () => {
      mockAppRepo.findById.mockResolvedValue(null);

      await expect(useCase.markAsViewed(applicationId, hrId, companyId)).rejects.toThrow('Application not found');
    });
  });

  describe('markAsNotSuitable', () => {
    const applicationId = 'app-1';
    const hrId = 'hr-1';
    const companyId = 'company-1';

    it('should mark application as NOT_SUITABLE and send notification', async () => {
      const app = makeApp({ status: ApplicationStatus.VIEWED });
      mockAppRepo.findById.mockResolvedValue(app);
      mockAppRepo.updateStatus.mockResolvedValue(undefined);
      mockTimelineRepo.save.mockResolvedValue(undefined);
      mockNotifRepo.save.mockResolvedValue(undefined);

      await useCase.markAsNotSuitable(applicationId, hrId, companyId);

      expect(mockAppRepo.updateStatus).toHaveBeenCalledWith(applicationId, ApplicationStatus.NOT_SUITABLE);
      expect(mockTimelineRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          applicationId,
          toStatus: ApplicationStatus.NOT_SUITABLE,
          operatorId: hrId,
        }),
      );
      expect(mockNotifRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          receiverId: app.candidateId,
          type: NotificationType.MARKED_NOT_SUITABLE,
        }),
      );
    });

    it('should throw if application is already NOT_SUITABLE', async () => {
      const app = makeApp({ status: ApplicationStatus.NOT_SUITABLE });
      mockAppRepo.findById.mockResolvedValue(app);

      await expect(useCase.markAsNotSuitable(applicationId, hrId, companyId)).rejects.toThrow('Invalid status transition');
    });

    it('should throw if HR is from a different company', async () => {
      const app = makeApp({ companyId: 'other-company', status: ApplicationStatus.APPLIED });
      mockAppRepo.findById.mockResolvedValue(app);

      await expect(useCase.markAsNotSuitable(applicationId, hrId, companyId)).rejects.toThrow('HR does not belong to this company');
    });

    it('should throw if application is not found', async () => {
      mockAppRepo.findById.mockResolvedValue(null);

      await expect(useCase.markAsNotSuitable(applicationId, hrId, companyId)).rejects.toThrow('Application not found');
    });
  });

  describe('inviteInterview', () => {
    const applicationId = 'app-1';
    const hrId = 'hr-1';
    const companyId = 'company-1';
    const interviewDto = {
      interviewTime: '2026-06-01T10:00:00Z',
      location: 'Room 101',
      interviewer: 'Manager Wang',
      notes: 'Bring portfolio',
    };

    it('should transition to INTERVIEW_INVITED, create timeline, and send notification', async () => {
      const app = makeApp({ status: ApplicationStatus.VIEWED });
      mockAppRepo.findById.mockResolvedValue(app);
      mockAppRepo.updateStatus.mockResolvedValue(undefined);
      mockTimelineRepo.save.mockResolvedValue(undefined);
      mockNotifRepo.save.mockResolvedValue(undefined);

      await useCase.inviteInterview(applicationId, hrId, companyId, interviewDto);

      expect(mockAppRepo.updateStatus).toHaveBeenCalledWith(
        applicationId,
        ApplicationStatus.INTERVIEW_INVITED,
        expect.objectContaining({
          time: expect.any(Date),
          location: 'Room 101',
          interviewer: 'Manager Wang',
          notes: 'Bring portfolio',
        }),
      );
      expect(mockTimelineRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          applicationId,
          toStatus: ApplicationStatus.INTERVIEW_INVITED,
          operatorId: hrId,
          remark: expect.stringContaining('Room 101'),
        }),
      );
      expect(mockNotifRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          receiverId: app.candidateId,
          type: NotificationType.INTERVIEW_INVITED,
        }),
      );
    });

    it('should throw if application is not in a valid state for interview invite', async () => {
      const app = makeApp({ status: ApplicationStatus.APPLIED });
      mockAppRepo.findById.mockResolvedValue(app);

      await expect(useCase.inviteInterview(applicationId, hrId, companyId, interviewDto)).rejects.toThrow('Invalid status transition');
    });

    it('should throw if HR is from a different company', async () => {
      const app = makeApp({ companyId: 'other-company' });
      mockAppRepo.findById.mockResolvedValue(app);

      await expect(useCase.inviteInterview(applicationId, hrId, companyId, interviewDto)).rejects.toThrow('HR does not belong to this company');
    });

    it('should throw if application is not found', async () => {
      mockAppRepo.findById.mockResolvedValue(null);

      await expect(useCase.inviteInterview(applicationId, hrId, companyId, interviewDto)).rejects.toThrow('Application not found');
    });
  });

  describe('recordInterviewResult', () => {
    const applicationId = 'app-1';
    const hrId = 'hr-1';
    const companyId = 'company-1';
    const resultDto = { passed: true, feedback: 'Excellent performance' };

    it('should transition to INTERVIEW_PASSED when result is PASSED', async () => {
      const app = makeApp({ status: ApplicationStatus.INTERVIEW_INVITED });
      mockAppRepo.findById.mockResolvedValue(app);
      mockAppRepo.updateStatus.mockResolvedValue(undefined);
      mockTimelineRepo.save.mockResolvedValue(undefined);

      await useCase.recordInterviewResult(applicationId, hrId, companyId, resultDto);

      expect(mockAppRepo.updateStatus).toHaveBeenCalledWith(applicationId, ApplicationStatus.INTERVIEW_PASSED);
      expect(mockTimelineRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          applicationId,
          toStatus: ApplicationStatus.INTERVIEW_PASSED,
          operatorId: hrId,
          remark: 'Excellent performance',
        }),
      );
    });

    it('should create timeline with NOT_SUITABLE remark when not passed', async () => {
      // Note: NOT_SUITABLE is not a valid transition from INTERVIEW_INVITED per the current transition map.
      // The test verifies that trying to transition from INTERVIEW_INVITED to NOT_SUITABLE works (it is allowed).
      const app = makeApp({ status: ApplicationStatus.INTERVIEW_INVITED });
      mockAppRepo.findById.mockResolvedValue(app);
      mockAppRepo.updateStatus.mockResolvedValue(undefined);
      mockTimelineRepo.save.mockResolvedValue(undefined);

      await useCase.recordInterviewResult(applicationId, hrId, companyId, { passed: false, feedback: 'Not a fit' });

      // When passed=false, we transition to NOT_SUITABLE (valid from INTERVIEW_INVITED)
      expect(mockAppRepo.updateStatus).toHaveBeenCalledWith(applicationId, ApplicationStatus.NOT_SUITABLE);
      expect(mockTimelineRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          toStatus: ApplicationStatus.NOT_SUITABLE,
          remark: 'Not a fit',
        }),
      );
    });

    it('should throw if not in INTERVIEW_INVITED state', async () => {
      const app = makeApp({ status: ApplicationStatus.APPLIED });
      mockAppRepo.findById.mockResolvedValue(app);

      await expect(useCase.recordInterviewResult(applicationId, hrId, companyId, resultDto)).rejects.toThrow('Invalid status transition');
    });

    it('should throw if application is not found', async () => {
      mockAppRepo.findById.mockResolvedValue(null);

      await expect(useCase.recordInterviewResult(applicationId, hrId, companyId, resultDto)).rejects.toThrow('Application not found');
    });
  });

  describe('sendOffer', () => {
    const applicationId = 'app-1';
    const hrId = 'hr-1';
    const companyId = 'company-1';
    const offerDto = { salary: '50000', startDate: '2026-07-01', benefits: 'Health insurance' };

    it('should transition to OFFER_SENT and send notification when approval is approved', async () => {
      const app = makeApp({ status: ApplicationStatus.INTERVIEW_PASSED });
      mockAppRepo.findById.mockResolvedValue(app);
      const approvedApproval = createApproval({
        id: 'approval-1',
        applicationId,
        approverId: 'admin-1',
        status: ApprovalStatus.APPROVED,
      });
      mockApprovalRepo.findByApplication.mockResolvedValue([approvedApproval]);
      mockAppRepo.updateStatus.mockResolvedValue(undefined);
      mockTimelineRepo.save.mockResolvedValue(undefined);
      mockNotifRepo.save.mockResolvedValue(undefined);

      await useCase.sendOffer(applicationId, hrId, companyId, offerDto);

      expect(mockApprovalRepo.findByApplication).toHaveBeenCalledWith(applicationId);
      expect(mockAppRepo.updateStatus).toHaveBeenCalledWith(
        applicationId,
        ApplicationStatus.OFFER_SENT,
        undefined,
        expect.objectContaining({
          salary: 50000,
          onboardDate: expect.any(Date),
          benefits: 'Health insurance',
          sentAt: expect.any(Date),
        }),
      );
      expect(mockTimelineRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          applicationId,
          toStatus: ApplicationStatus.OFFER_SENT,
          operatorId: hrId,
        }),
      );
      expect(mockNotifRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          receiverId: app.candidateId,
          type: NotificationType.OFFER_SENT,
        }),
      );
    });

    it('should throw if no approval exists for this application', async () => {
      const app = makeApp({ status: ApplicationStatus.INTERVIEW_PASSED });
      mockAppRepo.findById.mockResolvedValue(app);
      mockApprovalRepo.findByApplication.mockResolvedValue([]);

      await expect(useCase.sendOffer(applicationId, hrId, companyId, offerDto)).rejects.toThrow('No approved approval found');
    });

    it('should throw if approval is not approved (PENDING)', async () => {
      const app = makeApp({ status: ApplicationStatus.INTERVIEW_PASSED });
      mockAppRepo.findById.mockResolvedValue(app);
      const pendingApproval = createApproval({
        id: 'approval-1',
        applicationId,
        approverId: 'admin-1',
        status: ApprovalStatus.PENDING,
      });
      mockApprovalRepo.findByApplication.mockResolvedValue([pendingApproval]);

      await expect(useCase.sendOffer(applicationId, hrId, companyId, offerDto)).rejects.toThrow('No approved approval found');
    });

    it('should throw if approval is rejected', async () => {
      const app = makeApp({ status: ApplicationStatus.INTERVIEW_PASSED });
      mockAppRepo.findById.mockResolvedValue(app);
      const rejectedApproval = createApproval({
        id: 'approval-1',
        applicationId,
        approverId: 'admin-1',
        status: ApprovalStatus.REJECTED,
      });
      mockApprovalRepo.findByApplication.mockResolvedValue([rejectedApproval]);

      await expect(useCase.sendOffer(applicationId, hrId, companyId, offerDto)).rejects.toThrow('No approved approval found');
    });

    it('should throw if application is not found', async () => {
      mockAppRepo.findById.mockResolvedValue(null);

      await expect(useCase.sendOffer(applicationId, hrId, companyId, offerDto)).rejects.toThrow('Application not found');
    });

    it('should throw if HR is from a different company', async () => {
      const app = makeApp({ companyId: 'other-company' });
      mockAppRepo.findById.mockResolvedValue(app);

      await expect(useCase.sendOffer(applicationId, hrId, companyId, offerDto)).rejects.toThrow('HR does not belong to this company');
    });
  });

  describe('respondToOffer', () => {
    const applicationId = 'app-1';
    const candidateId = 'candidate-1';

    it('should transition to OFFER_ACCEPTED when candidate accepts', async () => {
      const app = makeApp({ status: ApplicationStatus.OFFER_SENT, candidateId });
      mockAppRepo.findById.mockResolvedValue(app);
      mockAppRepo.updateStatus.mockResolvedValue(undefined);
      mockTimelineRepo.save.mockResolvedValue(undefined);

      await useCase.respondToOffer(applicationId, candidateId, { accepted: true });

      expect(mockAppRepo.updateStatus).toHaveBeenCalledWith(applicationId, ApplicationStatus.OFFER_ACCEPTED);
      expect(mockTimelineRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          applicationId,
          fromStatus: ApplicationStatus.OFFER_SENT,
          toStatus: ApplicationStatus.OFFER_ACCEPTED,
          operatorId: candidateId,
        }),
      );
    });

    it('should transition to OFFER_DECLINED when candidate declines', async () => {
      const app = makeApp({ status: ApplicationStatus.OFFER_SENT, candidateId });
      mockAppRepo.findById.mockResolvedValue(app);
      mockAppRepo.updateStatus.mockResolvedValue(undefined);
      mockTimelineRepo.save.mockResolvedValue(undefined);

      await useCase.respondToOffer(applicationId, candidateId, { accepted: false });

      expect(mockAppRepo.updateStatus).toHaveBeenCalledWith(applicationId, ApplicationStatus.OFFER_DECLINED);
      expect(mockTimelineRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          toStatus: ApplicationStatus.OFFER_DECLINED,
          operatorId: candidateId,
        }),
      );
    });

    it('should throw if not in OFFER_SENT state', async () => {
      const app = makeApp({ status: ApplicationStatus.APPLIED, candidateId });
      mockAppRepo.findById.mockResolvedValue(app);

      await expect(useCase.respondToOffer(applicationId, candidateId, { accepted: true })).rejects.toThrow('Invalid status transition');
    });

    it('should throw if application is not found', async () => {
      mockAppRepo.findById.mockResolvedValue(null);

      await expect(useCase.respondToOffer(applicationId, candidateId, { accepted: true })).rejects.toThrow('Application not found');
    });

    it('should throw if candidate does not own the application', async () => {
      const app = makeApp({ status: ApplicationStatus.OFFER_SENT, candidateId: 'other-candidate' });
      mockAppRepo.findById.mockResolvedValue(app);

      await expect(useCase.respondToOffer(applicationId, candidateId, { accepted: true })).rejects.toThrow('Candidate does not own this application');
    });
  });

  describe('getMyApplications', () => {
    it('should return paginated applications for a candidate', async () => {
      const apps = [makeApp(), makeApp({ id: 'app-2' })];
      mockAppRepo.findByCandidate.mockResolvedValue({ items: apps, total: 2 });

      const result = await useCase.getMyApplications('candidate-1', 1, 10);

      expect(mockAppRepo.findByCandidate).toHaveBeenCalledWith('candidate-1', 1, 10);
      expect(result.items).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.items[0].candidateId).toBe('candidate-1');
    });

    it('should return empty list when no applications exist', async () => {
      mockAppRepo.findByCandidate.mockResolvedValue({ items: [], total: 0 });

      const result = await useCase.getMyApplications('candidate-1', 1, 10);

      expect(result.items).toHaveLength(0);
      expect(result.total).toBe(0);
    });
  });

  describe('getCompanyApplications', () => {
    it('should return paginated applications for a company', async () => {
      const apps = [makeApp(), makeApp({ id: 'app-2' })];
      mockAppRepo.findByCompany.mockResolvedValue({ items: apps, total: 2 });

      const result = await useCase.getCompanyApplications('company-1', 1, 10);

      expect(mockAppRepo.findByCompany).toHaveBeenCalledWith('company-1', 1, 10, undefined);
      expect(result.items).toHaveLength(2);
      expect(result.total).toBe(2);
    });

    it('should filter by status when provided', async () => {
      mockAppRepo.findByCompany.mockResolvedValue({ items: [], total: 0 });

      await useCase.getCompanyApplications('company-1', 1, 10, ApplicationStatus.APPLIED);

      expect(mockAppRepo.findByCompany).toHaveBeenCalledWith('company-1', 1, 10, ApplicationStatus.APPLIED);
    });

    it('should return empty list when no applications exist', async () => {
      mockAppRepo.findByCompany.mockResolvedValue({ items: [], total: 0 });

      const result = await useCase.getCompanyApplications('company-1', 1, 10);

      expect(result.items).toHaveLength(0);
      expect(result.total).toBe(0);
    });
  });

  describe('getApplicationDetail', () => {
    it('should return application with timeline entries', async () => {
      const app = makeApp();
      const timeline = [
        makeTimelineEntry({ toStatus: ApplicationStatus.APPLIED }),
        makeTimelineEntry({ id: 'tl-2', toStatus: ApplicationStatus.VIEWED, fromStatus: ApplicationStatus.APPLIED }),
      ];

      mockAppRepo.findById.mockResolvedValue(app);
      mockTimelineRepo.findByApplication.mockResolvedValue(timeline);

      const result = await useCase.getApplicationDetail('app-1');

      expect(mockAppRepo.findById).toHaveBeenCalledWith('app-1');
      expect(mockTimelineRepo.findByApplication).toHaveBeenCalledWith('app-1');
      expect(result.application.id).toBe('app-1');
      expect(result.timeline).toHaveLength(2);
      expect(result.timeline[0].toStatus).toBe(ApplicationStatus.APPLIED);
    });

    it('should throw if application is not found', async () => {
      mockAppRepo.findById.mockResolvedValue(null);

      await expect(useCase.getApplicationDetail('nonexistent')).rejects.toThrow('Application not found');
    });
  });

  describe('withdrawApplication', () => {
    const applicationId = 'app-1';
    const candidateId = 'candidate-1';

    it('should transition to WITHDRAWN successfully', async () => {
      const app = makeApp({ status: ApplicationStatus.APPLIED, candidateId });
      mockAppRepo.findById.mockResolvedValue(app);
      mockAppRepo.updateStatus.mockResolvedValue(undefined);
      mockTimelineRepo.save.mockResolvedValue(undefined);

      await useCase.withdrawApplication(applicationId, candidateId);

      expect(mockAppRepo.updateStatus).toHaveBeenCalledWith(applicationId, ApplicationStatus.WITHDRAWN);
      expect(mockTimelineRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          applicationId,
          toStatus: ApplicationStatus.WITHDRAWN,
          operatorId: candidateId,
        }),
      );
    });

    it('should throw if already in a terminal state', async () => {
      const app = makeApp({ status: ApplicationStatus.OFFER_ACCEPTED, candidateId });
      mockAppRepo.findById.mockResolvedValue(app);

      await expect(useCase.withdrawApplication(applicationId, candidateId)).rejects.toThrow('Invalid status transition');
    });

    it('should throw if application is not found', async () => {
      mockAppRepo.findById.mockResolvedValue(null);

      await expect(useCase.withdrawApplication(applicationId, candidateId)).rejects.toThrow('Application not found');
    });

    it('should throw if candidate does not own the application', async () => {
      const app = makeApp({ status: ApplicationStatus.APPLIED, candidateId: 'other-candidate' });
      mockAppRepo.findById.mockResolvedValue(app);

      await expect(useCase.withdrawApplication(applicationId, candidateId)).rejects.toThrow('Candidate does not own this application');
    });
  });
});

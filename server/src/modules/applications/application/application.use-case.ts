import { Injectable, Inject } from '@nestjs/common';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { Application, ApplicationStatus, createApplication } from '@/modules/applications/domain/application.types';
import { transition } from '@/modules/applications/domain/application-status-machine.service';
import { ApplicationTimelineEntry, createTimelineEntry } from '@/modules/applications/domain/timeline.types';
import { IApplicationRepository } from '@/modules/applications/domain/application.repository.interface';
import { ITimelineRepository } from '@/modules/applications/domain/timeline.repository.interface';
import { IJobRepository } from '@/modules/jobs/domain/job.repository.interface';
import { JobStatus } from '@/modules/jobs/domain/job.types';
import { ICompanyRepository } from '@/modules/companies/domain/company.repository.interface';
import { CompanyStatus } from '@/modules/companies/domain/company.types';
import { IResumeRepository } from '@/modules/resumes/domain/resume.repository.interface';
import { Resume } from '@/modules/resumes/domain/resume.types';
import { INotificationRepository } from '@/modules/notifications/domain/notification.repository.interface';
import { NotificationType, createNotification } from '@/modules/notifications/domain/notification.types';
import { IInterviewApprovalRepository } from '@/modules/approvals/domain/approval.repository.interface';
import { ApprovalStatus } from '@/modules/approvals/domain/approval.types';
import { IUserRepository } from '@/modules/users/domain/user.repository.interface';

export interface SubmitApplicationDto {
  jobId: string;
  resumeId: string;
}

export interface InterviewDto {
  interviewTime: string;
  location: string;
  interviewer?: string;
  notes?: string;
}

export interface InterviewResultDto {
  passed: boolean;
  feedback?: string;
}

export interface OfferDto {
  salary: string;
  startDate: string;
  benefits?: string;
}

export interface OfferResponseDto {
  accepted: boolean;
  reason?: string;
}

export interface ApplicationDTO {
  id: string;
  candidateId: string;
  jobId: string;
  companyId: string;
  resumeId: string;
  status: ApplicationStatus;
  interviewTime: Date | null;
  interviewLocation: string | null;
  interviewer: string | null;
  interviewNotes: string | null;
  offerSalary: number | null;
  offerOnboardDate: Date | null;
  offerBenefits: string | null;
  offerSentAt: Date | null;
  offerResponseAt: Date | null;
  notSuitableReason: string | null;
  createdAt: Date;
  updatedAt: Date;
  timeline?: TimelineEntryDTO[];
}

export interface TimelineEntryDTO {
  id: string;
  applicationId: string;
  fromStatus: ApplicationStatus | null;
  toStatus: ApplicationStatus;
  operatorId: string | null;
  remark: string | null;
  createdAt: Date;
}

export interface IResumeCompletenessService {
  isResumeComplete(resume: Resume): boolean;
}

function toApplicationDTO(app: Application): ApplicationDTO {
  return {
    id: app.id,
    candidateId: app.candidateId,
    jobId: app.jobId,
    companyId: app.companyId,
    resumeId: app.resumeId,
    status: app.status,
    interviewTime: app.interview.time,
    interviewLocation: app.interview.location,
    interviewer: app.interview.interviewer,
    interviewNotes: app.interview.notes,
    offerSalary: app.offer.salary,
    offerOnboardDate: app.offer.onboardDate,
    offerBenefits: app.offer.benefits,
    offerSentAt: app.offer.sentAt,
    offerResponseAt: app.offer.responseAt,
    notSuitableReason: app.notSuitableReason,
    createdAt: app.createdAt,
    updatedAt: app.updatedAt,
  };
}

function toTimelineEntryDTO(entry: ApplicationTimelineEntry): TimelineEntryDTO {
  return {
    id: entry.id,
    applicationId: entry.applicationId,
    fromStatus: entry.fromStatus,
    toStatus: entry.toStatus,
    operatorId: entry.operatorId,
    remark: entry.remark,
    createdAt: entry.createdAt,
  };
}

@Injectable()
export class ApplicationUseCase {
  constructor(
    @Inject(DI_TOKENS.APPLICATION_REPOSITORY) private readonly appRepo: IApplicationRepository,
    @Inject(DI_TOKENS.TIMELINE_REPOSITORY) private readonly timelineRepo: ITimelineRepository,
    @Inject(DI_TOKENS.JOB_REPOSITORY) private readonly jobRepo: IJobRepository,
    @Inject(DI_TOKENS.COMPANY_REPOSITORY) private readonly companyRepo: ICompanyRepository,
    @Inject(DI_TOKENS.RESUME_REPOSITORY) private readonly resumeRepo: IResumeRepository,
    @Inject(DI_TOKENS.NOTIFICATION_REPOSITORY) private readonly notifRepo: INotificationRepository,
    @Inject(DI_TOKENS.APPROVAL_REPOSITORY) private readonly approvalRepo: IInterviewApprovalRepository,
    @Inject(DI_TOKENS.COMPLETENESS_SERVICE) private readonly completenessService: IResumeCompletenessService,
    @Inject(DI_TOKENS.USER_REPOSITORY) private readonly userRepo: IUserRepository,
  ) {}

  async submitApplication(candidateId: string, dto: SubmitApplicationDto): Promise<ApplicationDTO> {
    const resume = await this.resumeRepo.findById(dto.resumeId);
    if (!resume) throw new Error('Resume not found');

    if (!this.completenessService.isResumeComplete(resume)) {
      throw new Error('Resume is not complete (completeness < 80%)');
    }

    const existing = await this.appRepo.findByJobAndCandidate(dto.jobId, candidateId);
    if (existing) throw new Error('Candidate has already applied for this job');

    const job = await this.jobRepo.findById(dto.jobId);
    if (!job) throw new Error('Job not found');
    if (job.status !== JobStatus.ACTIVE) throw new Error('Job is not active');

    const company = await this.companyRepo.findById(job.companyId);
    if (!company) throw new Error('Company not found');
    if (company.status === CompanyStatus.DISABLED) throw new Error('Company is disabled');

    const app = createApplication({
      id: crypto.randomUUID(),
      candidateId,
      jobId: dto.jobId,
      companyId: job.companyId,
      resumeId: dto.resumeId,
    });

    await this.appRepo.save(app);

    const timelineEntry = createTimelineEntry({
      id: crypto.randomUUID(),
      applicationId: app.id,
      toStatus: ApplicationStatus.APPLIED,
      operatorId: candidateId,
    });
    await this.timelineRepo.save(timelineEntry);

    const hrUsers = await this.userRepo.findByCompany(job.companyId);
    for (const hrUser of hrUsers) {
      const notification = createNotification({
        id: crypto.randomUUID(),
        receiverId: hrUser.id,
        type: NotificationType.APPLICATION_SUBMITTED,
        title: 'New Job Application',
        content: `Candidate has applied for job: ${job.title}`,
        relatedId: app.id,
      });
      await this.notifRepo.save(notification);
    }

    return toApplicationDTO(app);
  }

  async markAsViewed(applicationId: string, hrId: string, companyId: string): Promise<void> {
    const app = await this.findAppOrThrow(applicationId);
    this.verifyHrCompany(app, companyId);
    this.performTransition(app, ApplicationStatus.VIEWED, hrId);
    await this.appRepo.updateStatus(applicationId, ApplicationStatus.VIEWED);
  }

  async markAsNotSuitable(applicationId: string, hrId: string, companyId: string, reason?: string): Promise<void> {
    const app = await this.findAppOrThrow(applicationId);
    this.verifyHrCompany(app, companyId);
    this.performTransition(app, ApplicationStatus.NOT_SUITABLE, hrId);
    await this.appRepo.updateStatus(applicationId, ApplicationStatus.NOT_SUITABLE, undefined, undefined, reason);

    const notification = createNotification({
      id: crypto.randomUUID(),
      receiverId: app.candidateId,
      type: NotificationType.MARKED_NOT_SUITABLE,
      title: 'Application Update',
      content: 'Your application has been marked as not suitable.',
      relatedId: app.id,
    });
    await this.notifRepo.save(notification);
  }

  async inviteInterview(applicationId: string, hrId: string, companyId: string, dto: InterviewDto): Promise<void> {
    const app = await this.findAppOrThrow(applicationId);
    this.verifyHrCompany(app, companyId);

    const interviewInfo = {
      time: dto.interviewTime ? new Date(dto.interviewTime) : null,
      location: dto.location,
      interviewer: dto.interviewer ?? null,
      notes: dto.notes ?? null,
    };

    this.performTransition(
      app,
      ApplicationStatus.INTERVIEW_INVITED,
      hrId,
      `Interview scheduled at ${dto.location} on ${dto.interviewTime}`,
    );

    await this.appRepo.updateStatus(applicationId, ApplicationStatus.INTERVIEW_INVITED, interviewInfo);

    const notification = createNotification({
      id: crypto.randomUUID(),
      receiverId: app.candidateId,
      type: NotificationType.INTERVIEW_INVITED,
      title: 'Interview Invitation',
      content: `You have been invited for an interview at ${dto.location} on ${dto.interviewTime}`,
      relatedId: app.id,
    });
    await this.notifRepo.save(notification);
  }

  async recordInterviewResult(applicationId: string, hrId: string, companyId: string, dto: InterviewResultDto): Promise<void> {
    const app = await this.findAppOrThrow(applicationId);
    this.verifyHrCompany(app, companyId);

    if (dto.passed) {
      this.performTransition(app, ApplicationStatus.INTERVIEW_PASSED, hrId, dto.feedback);
      await this.appRepo.updateStatus(applicationId, ApplicationStatus.INTERVIEW_PASSED);
    } else {
      this.performTransition(app, ApplicationStatus.NOT_SUITABLE, hrId, dto.feedback);
      await this.appRepo.updateStatus(applicationId, ApplicationStatus.NOT_SUITABLE);
    }
  }

  async sendOffer(applicationId: string, hrId: string, companyId: string, dto: OfferDto): Promise<void> {
    const app = await this.findAppOrThrow(applicationId);
    this.verifyHrCompany(app, companyId);

    const approvals = await this.approvalRepo.findByApplication(applicationId);
    const hasApproved = approvals.some((a) => a.status === ApprovalStatus.APPROVED);
    if (!hasApproved) throw new Error('No approved approval found for this application');

    this.performTransition(app, ApplicationStatus.OFFER_SENT, hrId);

    const offerInfo = {
      salary: parseFloat(dto.salary) || 0,
      onboardDate: dto.startDate ? new Date(dto.startDate) : null,
      benefits: dto.benefits ?? null,
      sentAt: new Date(),
      responseAt: null,
    };

    await this.appRepo.updateStatus(applicationId, ApplicationStatus.OFFER_SENT, undefined, offerInfo);

    const notification = createNotification({
      id: crypto.randomUUID(),
      receiverId: app.candidateId,
      type: NotificationType.OFFER_SENT,
      title: 'Job Offer',
      content: `You have received an offer with salary: ${dto.salary}, start date: ${dto.startDate}`,
      relatedId: app.id,
    });
    await this.notifRepo.save(notification);
  }

  async respondToOffer(applicationId: string, candidateId: string, dto: OfferResponseDto): Promise<void> {
    const app = await this.findAppOrThrow(applicationId);
    this.verifyCandidateOwnership(app, candidateId);

    const targetStatus = dto.accepted ? ApplicationStatus.OFFER_ACCEPTED : ApplicationStatus.OFFER_DECLINED;
    this.performTransition(app, targetStatus, candidateId);

    await this.appRepo.updateStatus(applicationId, targetStatus);
  }

  async getMyApplications(candidateId: string, page: number, pageSize: number): Promise<{ items: ApplicationDTO[]; total: number }> {
    const result = await this.appRepo.findByCandidate(candidateId, page, pageSize);
    return {
      items: result.items.map(toApplicationDTO),
      total: result.total,
    };
  }

  async getCompanyApplications(
    companyId: string,
    page: number,
    pageSize: number,
    status?: string,
  ): Promise<{ items: ApplicationDTO[]; total: number }> {
    const result = await this.appRepo.findByCompany(
      companyId,
      page,
      pageSize,
      status as ApplicationStatus | undefined,
    );
    return {
      items: result.items.map(toApplicationDTO),
      total: result.total,
    };
  }

  async getApplicationDetail(applicationId: string): Promise<ApplicationDTO> {
    const app = await this.findAppOrThrow(applicationId);
    const timeline = await this.timelineRepo.findByApplication(applicationId);

    const dto = toApplicationDTO(app);
    dto.timeline = timeline.map(toTimelineEntryDTO);
    return dto;
  }

  async withdrawApplication(applicationId: string, candidateId: string): Promise<void> {
    const app = await this.findAppOrThrow(applicationId);
    this.verifyCandidateOwnership(app, candidateId);
    this.performTransition(app, ApplicationStatus.WITHDRAWN, candidateId);

    await this.appRepo.updateStatus(applicationId, ApplicationStatus.WITHDRAWN);
  }

  private async findAppOrThrow(applicationId: string): Promise<Application> {
    const app = await this.appRepo.findById(applicationId);
    if (!app) throw new Error('Application not found');
    return app;
  }

  private verifyHrCompany(app: Application, companyId: string): void {
    if (app.companyId !== companyId) {
      throw new Error('HR does not belong to this company');
    }
  }

  private verifyCandidateOwnership(app: Application, candidateId: string): void {
    if (app.candidateId !== candidateId) {
      throw new Error('Candidate does not own this application');
    }
  }

  private performTransition(app: Application, targetStatus: ApplicationStatus, operatorId: string, remark?: string): void {
    const fromStatus = app.status;
    transition(fromStatus, targetStatus);

    const timelineEntry = createTimelineEntry({
      id: crypto.randomUUID(),
      applicationId: app.id,
      fromStatus,
      toStatus: targetStatus,
      operatorId,
      remark: remark ?? undefined,
    });
    this.timelineRepo.save(timelineEntry);
  }
}

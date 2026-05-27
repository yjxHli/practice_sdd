import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { IApplicationRepository } from '../domain/application.repository.interface';
import {
  Application,
  ApplicationStatus,
  InterviewInfo,
  OfferInfo,
  createApplication,
} from '../domain/application.types';
import { Prisma, ApplicationStatus as PrismaApplicationStatus } from '@prisma/client';

type PrismaApplicationRow = {
  id: string;
  candidateId: string;
  jobId: string;
  companyId: string;
  resumeId: string;
  status: string;
  isDeleted: boolean;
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
};

function toDomainApplication(row: PrismaApplicationRow): Application {
  const app = createApplication({
    id: row.id,
    candidateId: row.candidateId,
    jobId: row.jobId,
    companyId: row.companyId,
    resumeId: row.resumeId,
    status: row.status as ApplicationStatus,
    createdAt: row.createdAt,
  });

  return {
    ...app,
    isDeleted: row.isDeleted,
    interview: {
      time: row.interviewTime,
      location: row.interviewLocation,
      interviewer: row.interviewer,
      notes: row.interviewNotes,
    },
    offer: {
      salary: row.offerSalary,
      onboardDate: row.offerOnboardDate,
      benefits: row.offerBenefits,
      sentAt: row.offerSentAt,
      responseAt: row.offerResponseAt,
    },
    notSuitableReason: row.notSuitableReason,
    updatedAt: row.updatedAt,
  };
}

function flattenApplication(app: Application) {
  return {
    candidateId: app.candidateId,
    jobId: app.jobId,
    companyId: app.companyId,
    resumeId: app.resumeId,
    status: app.status as unknown as PrismaApplicationStatus,
    isDeleted: app.isDeleted,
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
  };
}

@Injectable()
export class PrismaApplicationRepository implements IApplicationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Application | null> {
    const row = await this.prisma.application.findUnique({ where: { id } });
    if (!row) return null;
    return toDomainApplication(row as PrismaApplicationRow);
  }

  async findByCandidate(
    candidateId: string,
    page: number = 1,
    pageSize: number = 20,
  ): Promise<{ items: Application[]; total: number }> {
    const where = { candidateId, isDeleted: false };
    const [rows, total] = await Promise.all([
      this.prisma.application.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.application.count({ where }),
    ]);
    return {
      items: rows.map((r) => toDomainApplication(r as PrismaApplicationRow)),
      total,
    };
  }

  async findByCompany(
    companyId: string,
    page: number = 1,
    pageSize: number = 20,
    status?: ApplicationStatus,
  ): Promise<{ items: Application[]; total: number }> {
    const where: Prisma.ApplicationWhereInput = { companyId, isDeleted: false };
    if (status) {
      where.status = status as unknown as PrismaApplicationStatus;
    }
    const [rows, total] = await Promise.all([
      this.prisma.application.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.application.count({ where }),
    ]);
    return {
      items: rows.map((r) => toDomainApplication(r as PrismaApplicationRow)),
      total,
    };
  }

  async findByJobAndCandidate(jobId: string, candidateId: string): Promise<Application | null> {
    const row = await this.prisma.application.findFirst({
      where: { jobId, candidateId, isDeleted: false },
    });
    if (!row) return null;
    return toDomainApplication(row as PrismaApplicationRow);
  }

  async save(application: Application): Promise<void> {
    await this.prisma.application.upsert({
      where: { id: application.id },
      create: {
        id: application.id,
        ...flattenApplication(application),
      },
      update: flattenApplication(application),
    });
  }

  async updateStatus(
    id: string,
    status: ApplicationStatus,
    interview?: InterviewInfo,
    offer?: OfferInfo,
    notSuitableReason?: string,
  ): Promise<void> {
    const data: any = { status: status as unknown as PrismaApplicationStatus };
    if (interview) {
      data.interviewTime = interview.time;
      data.interviewLocation = interview.location;
      data.interviewer = interview.interviewer;
      data.interviewNotes = interview.notes;
    }
    if (offer) {
      data.offerSalary = offer.salary;
      data.offerOnboardDate = offer.onboardDate;
      data.offerBenefits = offer.benefits;
      data.offerSentAt = offer.sentAt;
      data.offerResponseAt = offer.responseAt;
    }
    if (notSuitableReason !== undefined) {
      data.notSuitableReason = notSuitableReason;
    }
    await this.prisma.application.update({ where: { id }, data });
  }

  async bulkSoftDeleteByCompany(companyId: string): Promise<void> {
    await this.prisma.application.updateMany({
      where: { companyId, isDeleted: false },
      data: { isDeleted: true },
    });
  }
}

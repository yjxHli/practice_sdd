import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { IInterviewApprovalRepository } from '../domain/approval.repository.interface';
import {
  InterviewApproval,
  ApprovalStatus,
  createApproval,
} from '../domain/approval.types';
import { Prisma, ApprovalStatus as PrismaApprovalStatus } from '@prisma/client';

type PrismaApprovalRow = {
  id: string;
  applicationId: string;
  approverId: string;
  status: string;
  comment: string | null;
  createdAt: Date;
  updatedAt: Date;
};

function toDomainApproval(row: PrismaApprovalRow): InterviewApproval {
  return createApproval({
    id: row.id,
    applicationId: row.applicationId,
    approverId: row.approverId,
    status: row.status as ApprovalStatus,
    comment: row.comment ?? undefined,
    createdAt: row.createdAt,
  });
}

@Injectable()
export class PrismaApprovalRepository implements IInterviewApprovalRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<InterviewApproval | null> {
    const row = await this.prisma.interviewApproval.findUnique({ where: { id } });
    if (!row) return null;
    return toDomainApproval(row as PrismaApprovalRow);
  }

  async findByApplication(applicationId: string): Promise<InterviewApproval[]> {
    const rows = await this.prisma.interviewApproval.findMany({
      where: { applicationId },
    });
    return rows.map((r) => toDomainApproval(r as PrismaApprovalRow));
  }

  async findPendingByApprover(
    approverId: string,
    page: number = 1,
    pageSize: number = 20,
  ): Promise<{ items: InterviewApproval[]; total: number }> {
    const where: Prisma.InterviewApprovalWhereInput = {
      status: 'PENDING' as PrismaApprovalStatus,
      approverId,
    };
    const [rows, total] = await Promise.all([
      this.prisma.interviewApproval.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.interviewApproval.count({ where }),
    ]);
    return {
      items: rows.map((r) => toDomainApproval(r as PrismaApprovalRow)),
      total,
    };
  }

  async save(approval: InterviewApproval): Promise<void> {
    await this.prisma.interviewApproval.upsert({
      where: { id: approval.id },
      create: {
        id: approval.id,
        applicationId: approval.applicationId,
        approverId: approval.approverId,
        status: approval.status as unknown as PrismaApprovalStatus,
        comment: approval.comment,
        createdAt: approval.createdAt,
      },
      update: {
        applicationId: approval.applicationId,
        approverId: approval.approverId,
        status: approval.status as unknown as PrismaApprovalStatus,
        comment: approval.comment,
      },
    });
  }

  async updateStatus(id: string, status: ApprovalStatus, comment?: string): Promise<void> {
    const data: any = { status: status as unknown as PrismaApprovalStatus };
    if (comment !== undefined) {
      data.comment = comment;
    }
    await this.prisma.interviewApproval.update({ where: { id }, data });
  }
}

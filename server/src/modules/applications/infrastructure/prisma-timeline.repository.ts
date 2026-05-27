import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { ITimelineRepository } from '../domain/timeline.repository.interface';
import {
  ApplicationTimelineEntry,
  createTimelineEntry,
} from '../domain/timeline.types';
import { ApplicationStatus } from '../domain/application.types';
import { Prisma, ApplicationStatus as PrismaApplicationStatus } from '@prisma/client';

type PrismaTimelineRow = {
  id: string;
  applicationId: string;
  fromStatus: string | null;
  toStatus: string;
  operatorId: string | null;
  remark: string | null;
  createdAt: Date;
};

function toDomainTimeline(row: PrismaTimelineRow): ApplicationTimelineEntry {
  return createTimelineEntry({
    id: row.id,
    applicationId: row.applicationId,
    toStatus: row.toStatus as ApplicationStatus,
    fromStatus: (row.fromStatus as ApplicationStatus) ?? null,
    operatorId: row.operatorId ?? undefined,
    remark: row.remark ?? undefined,
    createdAt: row.createdAt,
  });
}

@Injectable()
export class PrismaTimelineRepository implements ITimelineRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByApplication(applicationId: string): Promise<ApplicationTimelineEntry[]> {
    const rows = await this.prisma.applicationTimeline.findMany({
      where: { applicationId },
      orderBy: { createdAt: 'asc' },
    });
    return rows.map((r) => toDomainTimeline(r as PrismaTimelineRow));
  }

  async save(entry: ApplicationTimelineEntry): Promise<void> {
    await this.prisma.applicationTimeline.create({
      data: {
        id: entry.id,
        applicationId: entry.applicationId,
        fromStatus: entry.fromStatus as unknown as PrismaApplicationStatus,
        toStatus: entry.toStatus as unknown as PrismaApplicationStatus,
        operatorId: entry.operatorId,
        remark: entry.remark,
        createdAt: entry.createdAt,
      },
    });
  }
}

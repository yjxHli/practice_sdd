import { Injectable, Inject } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { IJobRepository } from '../domain/job.repository.interface';
import { Job, JobStatus, SalaryRange, createJob } from '../domain/job.types';

@Injectable()
export class PrismaJobRepository implements IJobRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Job | null> {
    const record = await this.prisma.job.findUnique({
      where: { id },
      include: { company: true },
    });
    if (!record) return null;
    return this.toDomain(record);
  }

  async findByCompany(companyId: string): Promise<Job[]> {
    const records = await this.prisma.job.findMany({
      where: { companyId },
    });
    return records.map((r) => this.toDomain(r));
  }

  async findAllActive(
    page = 1,
    pageSize = 10,
    filters?: { type?: string; keyword?: string; companyId?: string },
  ): Promise<{ items: Job[]; total: number }> {
    const where: any = { status: 'ACTIVE' };
    if (filters?.type) where.type = filters.type;
    if (filters?.keyword) {
      where.OR = [
        { title: { contains: filters.keyword } },
        { description: { contains: filters.keyword } },
      ];
    }
    if (filters?.companyId) where.companyId = filters.companyId;
    const [items, total] = await Promise.all([
      this.prisma.job.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { company: true },
      }),
      this.prisma.job.count({ where }),
    ]);
    return { items: items.map((r) => this.toDomain(r)), total };
  }

  async save(job: Job): Promise<void> {
    const data = this.toPrisma(job);
    const exists = await this.prisma.job.findUnique({ where: { id: job.id } });
    if (exists) {
      await this.prisma.job.update({ where: { id: job.id }, data });
    } else {
      await this.prisma.job.create({ data: { id: job.id, ...data } });
    }
  }

  async updateStatus(id: string, status: JobStatus): Promise<void> {
    await this.prisma.job.update({
      where: { id },
      data: { status: status as any },
    });
  }

  async deactivateByCompany(companyId: string): Promise<void> {
    await this.prisma.job.updateMany({
      where: { companyId },
      data: { status: 'INACTIVE' },
    });
  }

  private toDomain(record: any): Job {
    return createJob({
      id: record.id,
      companyId: record.companyId,
      title: record.title,
      department: record.department,
      location: record.location,
      type: record.type as any,
      salary: new SalaryRange(record.salaryMin, record.salaryMax),
      description: record.description,
      requirements: record.requirements,
      headcount: record.headcount,
      status: record.status as any,
      deadline: record.deadline,
      publishedAt: record.publishedAt,
      createdAt: record.createdAt,
    });
  }

  private toPrisma(job: Job): any {
    return {
      companyId: job.companyId,
      title: job.title,
      department: job.department,
      location: job.location,
      type: job.type as any,
      salaryMin: job.salary.min,
      salaryMax: job.salary.max,
      description: job.description,
      requirements: job.requirements,
      headcount: job.headcount,
      status: job.status as any,
      deadline: job.deadline,
      publishedAt: job.publishedAt,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
    };
  }
}

import { Injectable, Inject } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { IJobRepository } from '@/modules/jobs/domain/job.repository.interface';
import { ICompanyRepository } from '@/modules/companies/domain/company.repository.interface';
import {
  JobType, JobStatus, SalaryRange, createJob, canActivateJob, canDeactivateJob,
} from '@/modules/jobs/domain/job.types';
import type { Job } from '@/modules/jobs/domain/job.types';
import { CompanyStatus } from '@/modules/companies/domain/company.types';
import { CreateJobDto, UpdateJobDto, JobDTO } from './job.dto';

function toJobDTO(job: Job): JobDTO {
  return {
    id: job.id,
    companyId: job.companyId,
    title: job.title,
    department: job.department,
    location: job.location,
    type: job.type,
    salaryMin: job.salary.min,
    salaryMax: job.salary.max,
    description: job.description,
    requirements: job.requirements,
    headcount: job.headcount,
    status: job.status,
    deadline: job.deadline,
    publishedAt: job.publishedAt,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };
}

@Injectable()
export class JobUseCase {
  constructor(
    @Inject(DI_TOKENS.JOB_REPOSITORY) private readonly jobRepo: IJobRepository,
    @Inject(DI_TOKENS.COMPANY_REPOSITORY) private readonly companyRepo: ICompanyRepository,
  ) {}

  async createJob(companyId: string, dto: CreateJobDto): Promise<JobDTO> {
    const company = await this.companyRepo.findById(companyId);
    if (!company || company.status !== CompanyStatus.ACTIVE) {
      throw new Error('Company not found or not active');
    }

    const salary = new SalaryRange(dto.salaryMin, dto.salaryMax);
    const job = createJob({
      id: randomUUID(),
      companyId,
      title: dto.title,
      department: dto.department,
      location: dto.location,
      type: dto.type as JobType,
      salary,
      description: dto.description,
      requirements: dto.requirements,
      headcount: dto.headcount,
      deadline: dto.deadline ? new Date(dto.deadline) : undefined,
      status: JobStatus.ACTIVE,
    });

    await this.jobRepo.save(job);
    return toJobDTO(job);
  }

  async updateJob(id: string, companyId: string, dto: UpdateJobDto): Promise<JobDTO> {
    const job = await this.jobRepo.findById(id);
    if (!job) throw new Error('Job not found');
    if (job.companyId !== companyId) throw new Error('Forbidden');

    const salary = new SalaryRange(
      dto.salaryMin ?? job.salary.min,
      dto.salaryMax ?? job.salary.max,
    );

    const updated: Job = {
      ...job,
      title: dto.title ?? job.title,
      department: dto.department !== undefined ? dto.department : job.department,
      location: dto.location !== undefined ? dto.location : job.location,
      type: dto.type ? (dto.type as JobType) : job.type,
      salary,
      description: dto.description ?? job.description,
      requirements: dto.requirements !== undefined ? dto.requirements : job.requirements,
      headcount: dto.headcount ?? job.headcount,
      deadline: dto.deadline !== undefined
        ? (dto.deadline ? new Date(dto.deadline) : null)
        : job.deadline,
      updatedAt: new Date(),
    };

    await this.jobRepo.save(updated);
    return toJobDTO(updated);
  }

  async activateJob(id: string, companyId: string): Promise<void> {
    const job = await this.jobRepo.findById(id);
    if (!job) throw new Error('Job not found');
    if (job.companyId !== companyId) throw new Error('Forbidden');

    if (!canActivateJob(job)) {
      throw new Error('Job is not in INACTIVE status');
    }

    const company = await this.companyRepo.findById(companyId);
    if (!company || company.status !== CompanyStatus.ACTIVE) {
      throw new Error('Company is not active, cannot activate job');
    }

    await this.jobRepo.updateStatus(id, JobStatus.ACTIVE);
  }

  async deactivateJob(id: string, companyId: string): Promise<void> {
    const job = await this.jobRepo.findById(id);
    if (!job) throw new Error('Job not found');
    if (job.companyId !== companyId) throw new Error('Forbidden');

    if (!canDeactivateJob(job)) {
      throw new Error('Cannot deactivate an already inactive job');
    }

    await this.jobRepo.updateStatus(id, JobStatus.INACTIVE);
  }

  async getJob(id: string): Promise<JobDTO> {
    const job = await this.jobRepo.findById(id);
    if (!job) throw new Error('Job not found');
    return toJobDTO(job);
  }

  async getJobs(
    page: number,
    pageSize: number,
    filters?: { type?: string; keyword?: string; companyId?: string },
  ): Promise<{ items: JobDTO[]; total: number }> {
    const result = await this.jobRepo.findAllActive(page, pageSize, filters);
    return {
      items: result.items.map(toJobDTO),
      total: result.total,
    };
  }

  async getMyCompanyJobs(
    companyId: string,
    page: number,
    pageSize: number,
  ): Promise<{ items: JobDTO[]; total: number }> {
    const jobs = await this.jobRepo.findByCompany(companyId);
    const start = (page - 1) * pageSize;
    const paged = jobs.slice(start, start + pageSize);
    return {
      items: paged.map(toJobDTO),
      total: jobs.length,
    };
  }
}

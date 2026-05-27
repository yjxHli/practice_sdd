import { Job, JobStatus } from './job.types';

export interface IJobRepository {
  findById(id: string): Promise<Job | null>;
  findByCompany(companyId: string): Promise<Job[]>;
  findAllActive(page?: number, pageSize?: number, filters?: { type?: string; keyword?: string; companyId?: string }): Promise<{ items: Job[]; total: number }>;
  save(job: Job): Promise<void>;
  updateStatus(id: string, status: JobStatus): Promise<void>;
  deactivateByCompany(companyId: string): Promise<void>;
}

import { Application, ApplicationStatus } from './application.types';

export interface IApplicationRepository {
  findById(id: string): Promise<Application | null>;
  findByCandidate(candidateId: string, page?: number, pageSize?: number): Promise<{ items: Application[]; total: number }>;
  findByCompany(companyId: string, page?: number, pageSize?: number, status?: ApplicationStatus): Promise<{ items: Application[]; total: number }>;
  findByJobAndCandidate(jobId: string, candidateId: string): Promise<Application | null>;
  save(application: Application): Promise<void>;
  updateStatus(id: string, status: ApplicationStatus, interview?: any, offer?: any, notSuitableReason?: string): Promise<void>;
  bulkSoftDeleteByCompany(companyId: string): Promise<void>;
}

import { Company } from './company.types';

export interface ICompanyRepository {
  findById(id: string): Promise<Company | null>;
  findByName(name: string): Promise<Company | null>;
  findAll(page?: number, pageSize?: number, includeDisabled?: boolean): Promise<{ items: Company[]; total: number }>;
  save(company: Company): Promise<void>;
  updateStatus(id: string, status: Company['status']): Promise<void>;
}

import { User } from './user.types';

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByPhone(phone: string): Promise<User | null>;
  findByCompany(companyId: string): Promise<User[]>;
  save(user: User): Promise<void>;
  updateStatus(id: string, status: User['status']): Promise<void>;
  findAll(page?: number, pageSize?: number, role?: string): Promise<{ items: User[]; total: number }>;
}

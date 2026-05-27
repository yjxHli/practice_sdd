import { Resume } from './resume.types';

export interface IResumeRepository {
  findById(id: string): Promise<Resume | null>;
  findByUser(userId: string): Promise<Resume[]>;
  findDefault(userId: string): Promise<Resume | null>;
  save(resume: Resume): Promise<void>;
  delete(id: string): Promise<void>;
  unsetDefaultByUser(userId: string): Promise<void>;
}

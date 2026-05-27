import { BasicInfo, Education, WorkExperience, Project } from '../domain/resume.types';

export interface CreateResumeDto {
  name: string;
  phone?: string;
  email?: string;
  education?: any[];
  workExperience?: any[];
  projects?: any[];
  skills?: string[];
}

export interface UpdateResumeDto {
  name?: string;
  phone?: string;
  email?: string;
  education?: any[];
  workExperience?: any[];
  projects?: any[];
  skills?: string[];
}

export interface ResumeDTO {
  id: string;
  userId: string;
  name: string;
  isDefault: boolean;
  completeness: number;
  attachment: string | null;
  basicInfo: BasicInfo;
  jobIntention: any;
  educations: Education[];
  workExperiences: WorkExperience[];
  projects: Project[];
  skills: string[];
  createdAt: Date;
  updatedAt: Date;
}

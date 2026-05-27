export interface CreateJobDto {
  title: string;
  department?: string;
  location?: string;
  type: string;
  salaryMin: number;
  salaryMax: number;
  description: string;
  requirements?: string;
  headcount: number;
  deadline?: string;
}

export type UpdateJobDto = Partial<CreateJobDto>;

export interface JobDTO {
  id: string;
  companyId: string;
  title: string;
  department: string | null;
  location: string | null;
  type: string;
  salaryMin: number;
  salaryMax: number;
  description: string;
  requirements: string | null;
  headcount: number;
  status: string;
  deadline: Date | null;
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

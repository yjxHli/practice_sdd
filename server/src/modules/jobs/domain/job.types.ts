export enum JobType { FULL_TIME = 'FULL_TIME', PART_TIME = 'PART_TIME', INTERNSHIP = 'INTERNSHIP' }
export enum JobStatus { ACTIVE = 'ACTIVE', INACTIVE = 'INACTIVE' }

export class SalaryRange {
  constructor(public readonly min: number, public readonly max: number) {
    if (min < 0) throw new Error('Salary min cannot be negative');
    if (max < min) throw new Error('Salary max must be >= min');
  }
}

export interface Job {
  id: string;
  companyId: string;
  title: string;
  department: string | null;
  location: string | null;
  type: JobType;
  salary: SalaryRange;
  description: string;
  requirements: string | null;
  headcount: number;
  status: JobStatus;
  deadline: Date | null;
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export function createJob(props: {
  id: string;
  companyId: string;
  title: string;
  department?: string;
  location?: string;
  type: JobType;
  salary: SalaryRange;
  description: string;
  requirements?: string;
  headcount: number;
  status?: JobStatus;
  deadline?: Date;
  publishedAt?: Date;
  createdAt?: Date;
}): Job {
  return {
    id: props.id,
    companyId: props.companyId,
    title: props.title,
    department: props.department ?? null,
    location: props.location ?? null,
    type: props.type,
    salary: props.salary,
    description: props.description,
    requirements: props.requirements ?? null,
    headcount: props.headcount,
    status: props.status ?? JobStatus.ACTIVE,
    deadline: props.deadline ?? null,
    publishedAt: props.publishedAt ?? new Date(),
    createdAt: props.createdAt ?? new Date(),
    updatedAt: new Date(),
  };
}

export function canActivateJob(job: Job): boolean {
  return job.status === JobStatus.INACTIVE;
}

export function canDeactivateJob(job: Job): boolean {
  return job.status === JobStatus.ACTIVE;
}

import { JobUseCase } from '@/modules/jobs/application/job.use-case';
import { CreateJobDto, UpdateJobDto } from '@/modules/jobs/application/job.dto';
import { IJobRepository } from '@/modules/jobs/domain/job.repository.interface';
import { ICompanyRepository } from '@/modules/companies/domain/company.repository.interface';
import {
  JobType, JobStatus, SalaryRange, createJob,
} from '@/modules/jobs/domain/job.types';
import { CompanyStatus, createCompany, CompanyName } from '@/modules/companies/domain/company.types';
import type { Job } from '@/modules/jobs/domain/job.types';
import type { Company } from '@/modules/companies/domain/company.types';

type CompanyParams = {
  id?: string;
  name?: CompanyName;
  logo?: string;
  description?: string;
  scale?: string;
  industry?: string;
  address?: string;
  website?: string;
  status?: CompanyStatus;
  createdAt?: Date;
};

type JobParams = {
  id?: string;
  companyId?: string;
  title?: string;
  department?: string;
  location?: string;
  type?: JobType;
  salary?: SalaryRange;
  description?: string;
  requirements?: string;
  headcount?: number;
  status?: JobStatus;
  deadline?: Date;
  publishedAt?: Date;
  createdAt?: Date;
};

function makeCompany(overrides: CompanyParams = {}): Company {
  return createCompany({
    id: 'c1',
    name: new CompanyName('TestCo'),
    status: CompanyStatus.ACTIVE,
    ...overrides,
  });
}

function makeJob(overrides: JobParams = {}): Job {
  return createJob({
    id: 'j1',
    companyId: 'c1',
    title: 'Software Engineer',
    type: JobType.FULL_TIME,
    salary: new SalaryRange(10000, 20000),
    description: 'Test description',
    headcount: 2,
    ...overrides,
  });
}

describe('JobUseCase', () => {
  let useCase: JobUseCase;
  let jobRepo: jest.Mocked<IJobRepository>;
  let companyRepo: jest.Mocked<ICompanyRepository>;

  beforeEach(() => {
    jobRepo = {
      findById: jest.fn(),
      findByCompany: jest.fn(),
      findAllActive: jest.fn(),
      save: jest.fn(),
      updateStatus: jest.fn(),
      deactivateByCompany: jest.fn(),
    } as jest.Mocked<IJobRepository>;

    companyRepo = {
      findById: jest.fn(),
      findByName: jest.fn(),
      findAll: jest.fn(),
      save: jest.fn(),
      updateStatus: jest.fn(),
    } as jest.Mocked<ICompanyRepository>;

    useCase = new JobUseCase(jobRepo, companyRepo);
  });

  describe('createJob', () => {
    const createDto: CreateJobDto = {
      title: 'Software Engineer',
      type: 'FULL_TIME',
      salaryMin: 10000,
      salaryMax: 20000,
      description: 'Test job description',
      headcount: 2,
      department: 'Engineering',
      location: 'Shanghai',
      requirements: '3 years experience',
      deadline: '2025-12-31',
    };

    it('should create a job with ACTIVE status', async () => {
      companyRepo.findById.mockResolvedValue(makeCompany());

      const result = await useCase.createJob('c1', createDto);

      expect(companyRepo.findById).toHaveBeenCalledWith('c1');
      expect(jobRepo.save).toHaveBeenCalledTimes(1);
      const savedJob: Job = jobRepo.save.mock.calls[0][0];
      expect(savedJob.status).toBe(JobStatus.ACTIVE);
      expect(savedJob.title).toBe(createDto.title);
      expect(savedJob.department).toBe(createDto.department);
      expect(savedJob.location).toBe(createDto.location);
      expect(savedJob.type).toBe(JobType.FULL_TIME);
      expect(savedJob.salary.min).toBe(10000);
      expect(savedJob.salary.max).toBe(20000);
      expect(savedJob.description).toBe(createDto.description);
      expect(savedJob.requirements).toBe(createDto.requirements);
      expect(savedJob.headcount).toBe(2);
      expect(savedJob.deadline).toEqual(new Date('2025-12-31'));
      expect(result.status).toBe(JobStatus.ACTIVE);
      expect(result.title).toBe(createDto.title);
      expect(result.salaryMin).toBe(10000);
      expect(result.salaryMax).toBe(20000);
    });

    it('should scope the job to the provided companyId', async () => {
      companyRepo.findById.mockResolvedValue(makeCompany({ id: 'c2' }));

      const result = await useCase.createJob('c2', createDto);

      const savedJob: Job = jobRepo.save.mock.calls[0][0];
      expect(savedJob.companyId).toBe('c2');
      expect(result.companyId).toBe('c2');
    });

    it('should throw if company is not found', async () => {
      companyRepo.findById.mockResolvedValue(null);

      await expect(useCase.createJob('c1', createDto)).rejects.toThrow('Company not found or not active');
    });

    it('should throw if company is DISABLED', async () => {
      companyRepo.findById.mockResolvedValue(makeCompany({ status: CompanyStatus.DISABLED }));

      await expect(useCase.createJob('c1', createDto)).rejects.toThrow('Company not found or not active');
    });
  });

  describe('updateJob', () => {
    it('should update job fields', async () => {
      const existingJob = makeJob();
      jobRepo.findById.mockResolvedValue(existingJob);

      const updateDto: UpdateJobDto = {
        title: 'Senior Engineer',
        salaryMin: 20000,
        salaryMax: 35000,
        headcount: 3,
      };

      const result = await useCase.updateJob('j1', 'c1', updateDto);

      expect(jobRepo.findById).toHaveBeenCalledWith('j1');
      expect(jobRepo.save).toHaveBeenCalledTimes(1);
      const savedJob: Job = jobRepo.save.mock.calls[0][0];
      expect(savedJob.title).toBe('Senior Engineer');
      expect(savedJob.salary.min).toBe(20000);
      expect(savedJob.salary.max).toBe(35000);
      expect(savedJob.headcount).toBe(3);
      expect(savedJob.description).toBe(existingJob.description);
      expect(result.title).toBe('Senior Engineer');
      expect(result.salaryMin).toBe(20000);
    });

    it('should throw if job not found', async () => {
      jobRepo.findById.mockResolvedValue(null);

      await expect(useCase.updateJob('nonexistent', 'c1', {}))
        .rejects.toThrow('Job not found');
    });

    it('should throw if job belongs to different company', async () => {
      const job = makeJob({ companyId: 'c2' });
      jobRepo.findById.mockResolvedValue(job);

      await expect(useCase.updateJob('j1', 'c1', {}))
        .rejects.toThrow('Forbidden');
    });

    it('should preserve unchanged fields', async () => {
      const existingJob = makeJob({ department: 'Dev', location: 'Beijing' });
      jobRepo.findById.mockResolvedValue(existingJob);

      await useCase.updateJob('j1', 'c1', { title: 'New Title' });

      const savedJob: Job = jobRepo.save.mock.calls[0][0];
      expect(savedJob.department).toBe('Dev');
      expect(savedJob.location).toBe('Beijing');
      expect(savedJob.description).toBe(existingJob.description);
    });
  });

  describe('activateJob', () => {
    it('should activate an INACTIVE job', async () => {
      const inactiveJob = makeJob({ status: JobStatus.INACTIVE });
      jobRepo.findById.mockResolvedValue(inactiveJob);
      companyRepo.findById.mockResolvedValue(makeCompany());

      await useCase.activateJob('j1', 'c1');

      expect(jobRepo.findById).toHaveBeenCalledWith('j1');
      expect(companyRepo.findById).toHaveBeenCalledWith('c1');
      expect(jobRepo.updateStatus).toHaveBeenCalledWith('j1', JobStatus.ACTIVE);
    });

    it('should throw if job not found', async () => {
      jobRepo.findById.mockResolvedValue(null);

      await expect(useCase.activateJob('j1', 'c1')).rejects.toThrow('Job not found');
    });

    it('should throw if job belongs to different company', async () => {
      const job = makeJob({ status: JobStatus.INACTIVE, companyId: 'c2' });
      jobRepo.findById.mockResolvedValue(job);

      await expect(useCase.activateJob('j1', 'c1')).rejects.toThrow('Forbidden');
    });

    it('should throw if job is already ACTIVE', async () => {
      const activeJob = makeJob({ status: JobStatus.ACTIVE });
      jobRepo.findById.mockResolvedValue(activeJob);
      companyRepo.findById.mockResolvedValue(makeCompany());

      await expect(useCase.activateJob('j1', 'c1')).rejects.toThrow('Job is not in INACTIVE status');
    });

    it('should throw if company is DISABLED', async () => {
      const inactiveJob = makeJob({ status: JobStatus.INACTIVE });
      jobRepo.findById.mockResolvedValue(inactiveJob);
      companyRepo.findById.mockResolvedValue(makeCompany({ status: CompanyStatus.DISABLED }));

      await expect(useCase.activateJob('j1', 'c1')).rejects.toThrow('Company is not active, cannot activate job');
    });
  });

  describe('deactivateJob', () => {
    it('should deactivate an ACTIVE job', async () => {
      const activeJob = makeJob({ status: JobStatus.ACTIVE });
      jobRepo.findById.mockResolvedValue(activeJob);

      await useCase.deactivateJob('j1', 'c1');

      expect(jobRepo.findById).toHaveBeenCalledWith('j1');
      expect(jobRepo.updateStatus).toHaveBeenCalledWith('j1', JobStatus.INACTIVE);
    });

    it('should throw if job not found', async () => {
      jobRepo.findById.mockResolvedValue(null);

      await expect(useCase.deactivateJob('j1', 'c1')).rejects.toThrow('Job not found');
    });

    it('should throw if job belongs to different company', async () => {
      const job = makeJob({ status: JobStatus.ACTIVE, companyId: 'c2' });
      jobRepo.findById.mockResolvedValue(job);

      await expect(useCase.deactivateJob('j1', 'c1')).rejects.toThrow('Forbidden');
    });

    it('should throw if job is already INACTIVE', async () => {
      const inactiveJob = makeJob({ status: JobStatus.INACTIVE });
      jobRepo.findById.mockResolvedValue(inactiveJob);

      await expect(useCase.deactivateJob('j1', 'c1')).rejects.toThrow('Cannot deactivate an already inactive job');
    });
  });

  describe('getJob', () => {
    it('should return job as DTO', async () => {
      const job = makeJob({
        department: 'Engineering',
        deadline: new Date('2025-12-31'),
      });
      jobRepo.findById.mockResolvedValue(job);

      const result = await useCase.getJob('j1');

      expect(jobRepo.findById).toHaveBeenCalledWith('j1');
      expect(result.id).toBe('j1');
      expect(result.companyId).toBe('c1');
      expect(result.title).toBe('Software Engineer');
      expect(result.department).toBe('Engineering');
      expect(result.location).toBeNull();
      expect(result.type).toBe(JobType.FULL_TIME);
      expect(result.salaryMin).toBe(10000);
      expect(result.salaryMax).toBe(20000);
      expect(result.description).toBe('Test description');
      expect(result.requirements).toBeNull();
      expect(result.headcount).toBe(2);
      expect(result.status).toBe(JobStatus.ACTIVE);
      expect(result.deadline).toEqual(new Date('2025-12-31'));
      expect(result.publishedAt).toEqual(job.publishedAt);
      expect(result.createdAt).toEqual(job.createdAt);
      expect(result.updatedAt).toEqual(job.updatedAt);
    });

    it('should throw if job not found', async () => {
      jobRepo.findById.mockResolvedValue(null);

      await expect(useCase.getJob('j1')).rejects.toThrow('Job not found');
    });
  });

  describe('getJobs', () => {
    it('should return paginated active jobs', async () => {
      const job1 = makeJob({ id: 'j1' });
      const job2 = makeJob({ id: 'j2' });
      jobRepo.findAllActive.mockResolvedValue({ items: [job1, job2], total: 2 });

      const result = await useCase.getJobs(1, 10);

      expect(jobRepo.findAllActive).toHaveBeenCalledWith(1, 10, undefined);
      expect(result.total).toBe(2);
      expect(result.items).toHaveLength(2);
      expect(result.items[0].id).toBe('j1');
      expect(result.items[1].id).toBe('j2');
    });

    it('should pass filters to repository', async () => {
      jobRepo.findAllActive.mockResolvedValue({ items: [], total: 0 });
      const filters = { type: 'FULL_TIME', keyword: 'engineer' };

      await useCase.getJobs(1, 20, filters);

      expect(jobRepo.findAllActive).toHaveBeenCalledWith(1, 20, filters);
    });
  });

  describe('getMyCompanyJobs', () => {
    it('should return all jobs for company', async () => {
      const job1 = makeJob({ id: 'j1', companyId: 'c1' });
      const job2 = makeJob({ id: 'j2', companyId: 'c1' });
      jobRepo.findByCompany.mockResolvedValue([job1, job2]);

      const result = await useCase.getMyCompanyJobs('c1', 1, 10);

      expect(jobRepo.findByCompany).toHaveBeenCalledWith('c1');
      expect(result.total).toBe(2);
      expect(result.items).toHaveLength(2);
    });

    it('should paginate results', async () => {
      const jobs = Array.from({ length: 25 }, (_, i) => makeJob({ id: `j${i + 1}`, companyId: 'c1' }));
      jobRepo.findByCompany.mockResolvedValue(jobs);

      const page1 = await useCase.getMyCompanyJobs('c1', 1, 10);
      expect(page1.items).toHaveLength(10);
      expect(page1.total).toBe(25);

      const page3 = await useCase.getMyCompanyJobs('c1', 3, 10);
      expect(page3.items).toHaveLength(5);
      expect(page3.total).toBe(25);
    });

    it('should return empty list for company with no jobs', async () => {
      jobRepo.findByCompany.mockResolvedValue([]);

      const result = await useCase.getMyCompanyJobs('c1', 1, 10);

      expect(result.items).toHaveLength(0);
      expect(result.total).toBe(0);
    });
  });
});

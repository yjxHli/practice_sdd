import {
  JobType, JobStatus, SalaryRange, createJob, canActivateJob, canDeactivateJob,
} from '@/modules/jobs/domain/job.types';

describe('SalaryRange', () => {
  it('should create valid salary range', () => {
    const sr = new SalaryRange(10000, 20000);
    expect(sr.min).toBe(10000);
    expect(sr.max).toBe(20000);
  });

  it('should reject negative min', () => {
    expect(() => new SalaryRange(-100, 1000)).toThrow('Salary min cannot be negative');
  });

  it('should reject max < min', () => {
    expect(() => new SalaryRange(20000, 10000)).toThrow('Salary max must be >= min');
  });

  it('should allow equal min and max', () => {
    expect(() => new SalaryRange(15000, 15000)).not.toThrow();
  });

  it('should allow zero min', () => {
    expect(() => new SalaryRange(0, 0)).not.toThrow();
  });
});

describe('createJob', () => {
  const salary = new SalaryRange(10000, 20000);

  it('should create job with defaults (ACTIVE, nulls, now)', () => {
    const job = createJob({
      id: '1',
      companyId: 'c1',
      title: '前端工程师',
      type: JobType.FULL_TIME,
      salary,
      description: '负责前端开发',
      headcount: 2,
    });
    expect(job.status).toBe(JobStatus.ACTIVE);
    expect(job.department).toBeNull();
    expect(job.location).toBeNull();
    expect(job.requirements).toBeNull();
    expect(job.deadline).toBeNull();
    expect(job.publishedAt).toBeInstanceOf(Date);
    expect(job.createdAt).toBeInstanceOf(Date);
  });

  it('should preserve explicit values', () => {
    const date = new Date('2024-06-01');
    const pubDate = new Date('2024-06-15');
    const deadline = new Date('2024-07-15');
    const job = createJob({
      id: '2',
      companyId: 'c1',
      title: '后端工程师',
      department: '技术部',
      location: '上海',
      type: JobType.PART_TIME,
      salary,
      description: '负责后端开发',
      requirements: '3年经验',
      headcount: 1,
      status: JobStatus.INACTIVE,
      deadline,
      publishedAt: pubDate,
      createdAt: date,
    });
    expect(job.title).toBe('后端工程师');
    expect(job.department).toBe('技术部');
    expect(job.location).toBe('上海');
    expect(job.type).toBe(JobType.PART_TIME);
    expect(job.salary.min).toBe(10000);
    expect(job.requirements).toBe('3年经验');
    expect(job.headcount).toBe(1);
    expect(job.status).toBe(JobStatus.INACTIVE);
    expect(job.deadline).toBe(deadline);
    expect(job.publishedAt).toBe(pubDate);
    expect(job.createdAt).toBe(date);
  });
});

describe('canActivateJob / canDeactivateJob', () => {
  const salary = new SalaryRange(10000, 20000);
  const base = { id: '1', companyId: 'c1', title: 't', type: JobType.FULL_TIME as JobType, salary, description: 'd', headcount: 1 };

  it('canActivateJob: INACTIVE => true, ACTIVE => false', () => {
    expect(canActivateJob(createJob({ ...base, status: JobStatus.INACTIVE }))).toBe(true);
    expect(canActivateJob(createJob({ ...base, status: JobStatus.ACTIVE }))).toBe(false);
  });

  it('canDeactivateJob: ACTIVE => true, INACTIVE => false', () => {
    expect(canDeactivateJob(createJob({ ...base, status: JobStatus.ACTIVE }))).toBe(true);
    expect(canDeactivateJob(createJob({ ...base, status: JobStatus.INACTIVE }))).toBe(false);
  });
});

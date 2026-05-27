import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ExecutionContext } from '@nestjs/common';
import request from 'supertest';
import { JobsController } from '@/modules/jobs/jobs.controller';
import { JobUseCase } from '@/modules/jobs/application/job.use-case';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { CompanyGuard } from '@/common/guards/company.guard';

describe('JobsController (e2e)', () => {
  let app: INestApplication;
  let useCase: {
    createJob: jest.Mock;
    updateJob: jest.Mock;
    activateJob: jest.Mock;
    deactivateJob: jest.Mock;
    getJob: jest.Mock;
    getJobs: jest.Mock;
    getMyCompanyJobs: jest.Mock;
  };

  const mockUser = { id: 'user-1', companyId: 'company-1' };

  beforeAll(async () => {
    useCase = {
      createJob: jest.fn(),
      updateJob: jest.fn(),
      activateJob: jest.fn(),
      deactivateJob: jest.fn(),
      getJob: jest.fn(),
      getJobs: jest.fn(),
      getMyCompanyJobs: jest.fn(),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [JobsController],
      providers: [
        { provide: JobUseCase, useValue: useCase },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: (ctx: ExecutionContext) => {
          const req = ctx.switchToHttp().getRequest();
          req.user = mockUser;
          return true;
        },
      })
      .overrideGuard(CompanyGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/v1/jobs', () => {
    const createDto = {
      title: 'Software Engineer',
      type: 'FULL_TIME',
      salaryMin: 10000,
      salaryMax: 20000,
      description: 'Test description',
      headcount: 2,
    };

    it('should create a job', async () => {
      useCase.createJob.mockResolvedValue({ id: 'job-1', ...createDto, companyId: 'company-1' });

      const res = await request(app.getHttpServer())
        .post('/api/v1/jobs')
        .send(createDto)
        .expect(201);

      expect(res.body.code).toBe(0);
      expect(res.body.data.id).toBe('job-1');
      expect(useCase.createJob).toHaveBeenCalledWith('company-1', createDto);
    });

    it('should return 400 when title is missing', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/jobs')
        .send({ description: 'no title' })
        .expect(400);
    });
  });

  describe('GET /api/v1/jobs (public)', () => {
    it('should list jobs without authentication', async () => {
      useCase.getJobs.mockResolvedValue({ items: [], total: 0 });

      const res = await request(app.getHttpServer())
        .get('/api/v1/jobs')
        .expect(200);

      expect(res.body.code).toBe(0);
    });

    it('should pass query filters', async () => {
      useCase.getJobs.mockResolvedValue({ items: [], total: 0 });

      await request(app.getHttpServer())
        .get('/api/v1/jobs?page=1&pageSize=5&type=FULL_TIME&keyword=engineer')
        .expect(200);

      expect(useCase.getJobs).toHaveBeenCalledWith(1, 5, { type: 'FULL_TIME', keyword: 'engineer' });
    });
  });

  describe('GET /api/v1/jobs/company', () => {
    it('should return company jobs', async () => {
      useCase.getMyCompanyJobs.mockResolvedValue({ items: [], total: 0 });

      const res = await request(app.getHttpServer())
        .get('/api/v1/jobs/company')
        .expect(200);

      expect(res.body.code).toBe(0);
      expect(useCase.getMyCompanyJobs).toHaveBeenCalledWith('company-1', 1, 10);
    });
  });

  describe('GET /api/v1/jobs/:id (public)', () => {
    it('should return job details', async () => {
      useCase.getJob.mockResolvedValue({ id: 'job-1', title: 'Test' });

      const res = await request(app.getHttpServer())
        .get('/api/v1/jobs/job-1')
        .expect(200);

      expect(res.body.code).toBe(0);
      expect(res.body.data.id).toBe('job-1');
    });

    it('should return 404 when job not found', async () => {
      useCase.getJob.mockRejectedValue(new Error('Job not found'));

      const res = await request(app.getHttpServer())
        .get('/api/v1/jobs/nonexistent')
        .expect(404);

      expect(res.body.message).toBe('Job not found');
    });
  });

  describe('PATCH /api/v1/jobs/:id', () => {
    it('should update a job', async () => {
      useCase.updateJob.mockResolvedValue({ id: 'job-1', title: 'Updated' });

      const res = await request(app.getHttpServer())
        .patch('/api/v1/jobs/job-1')
        .send({ title: 'Updated' })
        .expect(200);

      expect(res.body.code).toBe(0);
      expect(useCase.updateJob).toHaveBeenCalledWith('job-1', 'company-1', { title: 'Updated' });
    });

    it('should return 404 when job not found', async () => {
      useCase.updateJob.mockRejectedValue(new Error('Job not found'));

      await request(app.getHttpServer())
        .patch('/api/v1/jobs/nonexistent')
        .send({ title: 'X' })
        .expect(404);
    });

    it('should return 403 when forbidden', async () => {
      useCase.updateJob.mockRejectedValue(new Error('Forbidden'));

      await request(app.getHttpServer())
        .patch('/api/v1/jobs/job-1')
        .send({ title: 'X' })
        .expect(403);
    });
  });

  describe('POST /api/v1/jobs/:id/activate', () => {
    it('should activate a job', async () => {
      useCase.activateJob.mockResolvedValue(undefined);

      const res = await request(app.getHttpServer())
        .post('/api/v1/jobs/job-1/activate')
        .expect(201);

      expect(res.body.code).toBe(0);
    });

    it('should return 404 when job not found', async () => {
      useCase.activateJob.mockRejectedValue(new Error('Job not found'));

      await request(app.getHttpServer())
        .post('/api/v1/jobs/nonexistent/activate')
        .expect(404);
    });

    it('should return 403 when forbidden', async () => {
      useCase.activateJob.mockRejectedValue(new Error('Forbidden'));

      await request(app.getHttpServer())
        .post('/api/v1/jobs/job-1/activate')
        .expect(403);
    });
  });

  describe('POST /api/v1/jobs/:id/deactivate', () => {
    it('should deactivate a job', async () => {
      useCase.deactivateJob.mockResolvedValue(undefined);

      const res = await request(app.getHttpServer())
        .post('/api/v1/jobs/job-1/deactivate')
        .expect(201);

      expect(res.body.code).toBe(0);
    });

    it('should return 404 when job not found', async () => {
      useCase.deactivateJob.mockRejectedValue(new Error('Job not found'));

      await request(app.getHttpServer())
        .post('/api/v1/jobs/nonexistent/deactivate')
        .expect(404);
    });

    it('should return 403 when forbidden', async () => {
      useCase.deactivateJob.mockRejectedValue(new Error('Forbidden'));

      await request(app.getHttpServer())
        .post('/api/v1/jobs/job-1/deactivate')
        .expect(403);
    });
  });
});

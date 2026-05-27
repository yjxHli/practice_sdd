import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ExecutionContext } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { ApplicationsController } from './applications.controller';
import { ApplicationUseCase } from './application/application.use-case';
import { ApplicationStatus } from './domain/application.types';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

describe('ApplicationsController (e2e)', () => {
  let app: INestApplication;

  const mockUseCase: Record<string, jest.Mock> = {
    submitApplication: jest.fn(),
    getMyApplications: jest.fn(),
    getCompanyApplications: jest.fn(),
    getApplicationDetail: jest.fn(),
    markAsViewed: jest.fn(),
    markAsNotSuitable: jest.fn(),
    inviteInterview: jest.fn(),
    recordInterviewResult: jest.fn(),
    sendOffer: jest.fn(),
    respondToOffer: jest.fn(),
    withdrawApplication: jest.fn(),
  };

  const mockApplication = {
    id: 'app-1',
    candidateId: 'candidate-1',
    jobId: 'job-1',
    companyId: 'company-1',
    resumeId: 'resume-1',
    status: ApplicationStatus.APPLIED,
    interview: { time: null, location: null, interviewer: null, notes: null },
    offer: { salary: null, onboardDate: null, benefits: null, sentAt: null, responseAt: null },
    notSuitableReason: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [ApplicationsController],
      providers: [
        { provide: ApplicationUseCase, useValue: mockUseCase },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => {
          const req = context.switchToHttp().getRequest();
          req.user = { id: 'candidate-1', companyId: 'company-1' };
          return true;
        },
      })
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/v1/applications', () => {
    it('should submit application and return 201', async () => {
      mockUseCase.submitApplication.mockResolvedValue(mockApplication);

      const res = await request(app.getHttpServer())
        .post('/api/v1/applications')
        .send({ jobId: 'job-1', resumeId: 'resume-1' });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id', 'app-1');
      expect(res.body).toHaveProperty('status', ApplicationStatus.APPLIED);
    });

    it('should return 400 for empty body', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/applications')
        .send({});

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/v1/applications/my', () => {
    it('should return my applications', async () => {
      mockUseCase.getMyApplications.mockResolvedValue({
        items: [mockApplication],
        total: 1,
      });

      const res = await request(app.getHttpServer())
        .get('/api/v1/applications/my');

      expect(res.status).toBe(200);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.total).toBe(1);
    });
  });

  describe('GET /api/v1/applications/:id', () => {
    it('should return application detail', async () => {
      mockUseCase.getApplicationDetail.mockResolvedValue({
        application: mockApplication,
        timeline: [],
      });

      const res = await request(app.getHttpServer())
        .get('/api/v1/applications/app-1');

      expect(res.status).toBe(200);
      expect(res.body.application).toHaveProperty('id', 'app-1');
    });
  });

  describe('POST /api/v1/applications/:id/withdraw', () => {
    it('should withdraw application', async () => {
      mockUseCase.withdrawApplication.mockResolvedValue(undefined);

      const res = await request(app.getHttpServer())
        .post('/api/v1/applications/app-1/withdraw');

      expect(res.status).toBe(200);
    });
  });
});

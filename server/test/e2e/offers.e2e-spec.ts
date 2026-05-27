import { Test, TestingModule } from '@nestjs/testing';
import { CanActivate, ExecutionContext, INestApplication } from '@nestjs/common';
import request from 'supertest';
import { OffersController } from '@/modules/offers/presentation/offers.controller';
import { ApplicationUseCase } from '@/modules/applications/application/application.use-case';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { ApplicationStatus } from '@/modules/applications/domain/application.types';

function mockGuard(): CanActivate {
  return {
    canActivate: (context: ExecutionContext) => {
      const req = context.switchToHttp().getRequest();
      req.user = { id: 'user-1' };
      return true;
    },
  };
}

describe('OffersController (E2E)', () => {
  let app: INestApplication;
  let applicationUseCase: jest.Mocked<Pick<ApplicationUseCase, 'getApplicationDetail'>>;

  beforeAll(async () => {
    applicationUseCase = {
      getApplicationDetail: jest.fn(),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [OffersController],
      providers: [
        { provide: ApplicationUseCase, useValue: applicationUseCase },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(mockGuard())
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /api/v1/offers/:applicationId', () => {
    it('should return application detail with 200', async () => {
      applicationUseCase.getApplicationDetail.mockResolvedValue({
        application: {
          id: 'app-1',
          candidateId: 'cand-1',
          jobId: 'job-1',
          companyId: 'comp-1',
          resumeId: 'res-1',
          status: ApplicationStatus.OFFER_SENT,
          interview: { time: null, location: null, interviewer: null, notes: null },
          offer: { salary: 50000, onboardDate: new Date(), benefits: 'health', sentAt: new Date(), responseAt: null },
          notSuitableReason: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        timeline: [],
      });

      const res = await request(app.getHttpServer())
        .get('/api/v1/offers/app-1');

      expect(res.status).toBe(200);
      expect(res.body.application).toBeDefined();
      expect(res.body.application.id).toBe('app-1');
      expect(applicationUseCase.getApplicationDetail).toHaveBeenCalledWith('app-1');
    });
  });
});

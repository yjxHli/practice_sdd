import { Test, TestingModule } from '@nestjs/testing';
import { CanActivate, ExecutionContext, INestApplication } from '@nestjs/common';
import request from 'supertest';
import { ApprovalsController } from '@/modules/approvals/presentation/approvals.controller';
import { ApprovalUseCase } from '@/modules/approvals/application/approval.use-case';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

function mockGuard(): CanActivate {
  return {
    canActivate: (context: ExecutionContext) => {
      const req = context.switchToHttp().getRequest();
      req.user = { id: 'user-1' };
      return true;
    },
  };
}

describe('ApprovalsController (E2E)', () => {
  let app: INestApplication;
  let approvalUseCase: jest.Mocked<Pick<ApprovalUseCase, 'createApproval' | 'getPendingApprovals' | 'approve' | 'reject'>>;

  beforeAll(async () => {
    approvalUseCase = {
      createApproval: jest.fn(),
      getPendingApprovals: jest.fn(),
      approve: jest.fn(),
      reject: jest.fn(),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [ApprovalsController],
      providers: [
        { provide: ApprovalUseCase, useValue: approvalUseCase },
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

  describe('POST /api/v1/approvals', () => {
    it('should create an approval and return 201', async () => {
      const dto = { id: 'apv-1', applicationId: 'app-1', approverId: 'user-1', status: 'PENDING', comment: null, createdAt: new Date(), updatedAt: new Date() };
      approvalUseCase.createApproval.mockResolvedValue(dto);

      const res = await request(app.getHttpServer())
        .post('/api/v1/approvals')
        .send({ applicationId: 'app-1' });

      expect(res.status).toBe(201);
      expect(res.body.id).toBe('apv-1');
      expect(approvalUseCase.createApproval).toHaveBeenCalledWith('app-1', 'user-1');
    });
  });

  describe('GET /api/v1/approvals/pending', () => {
    it('should return pending approvals with 200', async () => {
      approvalUseCase.getPendingApprovals.mockResolvedValue({
        items: [
          { id: 'apv-1', applicationId: 'app-1', approverId: 'admin-1', status: 'PENDING', comment: null, createdAt: new Date(), updatedAt: new Date() },
        ],
        total: 1,
      });

      const res = await request(app.getHttpServer())
        .get('/api/v1/approvals/pending')
        .query({ page: 1, pageSize: 10 });

      expect(res.status).toBe(200);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.total).toBe(1);
      expect(approvalUseCase.getPendingApprovals).toHaveBeenCalledWith(1, 10);
    });
  });

  describe('POST /api/v1/approvals/:id/approve', () => {
    it('should approve and return 200', async () => {
      approvalUseCase.approve.mockResolvedValue(undefined);

      const res = await request(app.getHttpServer())
        .post('/api/v1/approvals/apv-1/approve');

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Approved successfully');
      expect(approvalUseCase.approve).toHaveBeenCalledWith('apv-1', 'user-1');
    });
  });

  describe('POST /api/v1/approvals/:id/reject', () => {
    it('should reject and return 200', async () => {
      approvalUseCase.reject.mockResolvedValue(undefined);

      const res = await request(app.getHttpServer())
        .post('/api/v1/approvals/apv-1/reject');

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Rejected successfully');
      expect(approvalUseCase.reject).toHaveBeenCalledWith('apv-1', 'user-1');
    });
  });
});

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { CompaniesController } from './companies.controller';
import { CompanyUseCase } from './application/company.use-case';
import { CompanyDisableService } from './domain/company-disable.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { TransformInterceptor } from '../../common/interceptors/transform.interceptor';

function makeMockCompanyDTO(overrides: Record<string, unknown> = {}) {
  return {
    id: 'company-1',
    name: 'Test Corp',
    logo: null,
    description: null,
    scale: null,
    industry: null,
    address: null,
    website: null,
    status: 'ACTIVE',
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  } as any;
}

describe('CompaniesController (e2e)', () => {
  let app: INestApplication;
  let companyUseCase: Record<'createCompany' | 'updateCompany' | 'getCompany' | 'getCompanies' | 'getMyCompany' | 'disableCompany', jest.Mock>;

  beforeAll(async () => {
    companyUseCase = {
      createCompany: jest.fn(),
      updateCompany: jest.fn(),
      getCompany: jest.fn(),
      getCompanies: jest.fn(),
      getMyCompany: jest.fn(),
      disableCompany: jest.fn(),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [CompaniesController],
      providers: [
        { provide: CompanyUseCase, useValue: companyUseCase },
        { provide: CompanyDisableService, useValue: {} },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalInterceptors(new TransformInterceptor());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/v1/companies', () => {
    it('should return 201 with company', async () => {
      companyUseCase.createCompany.mockResolvedValue(makeMockCompanyDTO());

      const res = await request(app.getHttpServer())
        .post('/api/v1/companies')
        .send({ name: 'Test Corp' });

      expect(res.status).toBe(201);
      expect(res.body.code).toBe(0);
      expect(res.body.data.id).toBe('company-1');
      expect(res.body.data.name).toBe('Test Corp');
      expect(res.body.message).toBe('ok');
    });

    it('should return 409 for duplicate company name', async () => {
      companyUseCase.createCompany.mockRejectedValue(new Error('Company name already exists'));

      const res = await request(app.getHttpServer())
        .post('/api/v1/companies')
        .send({ name: 'Test Corp' });

      expect(res.status).toBe(409);
    });

    it('should return 400 for invalid body', async () => {
      companyUseCase.createCompany.mockRejectedValue(new Error('Validation failed'));

      const res = await request(app.getHttpServer())
        .post('/api/v1/companies')
        .send({});

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/v1/companies', () => {
    it('should return 200 with paginated companies', async () => {
      companyUseCase.getCompanies.mockResolvedValue({
        items: [makeMockCompanyDTO()],
        total: 1,
      });

      const res = await request(app.getHttpServer())
        .get('/api/v1/companies')
        .query({ page: 1, pageSize: 10 });

      expect(res.status).toBe(200);
      expect(res.body.code).toBe(0);
      expect(res.body.data.items).toHaveLength(1);
      expect(res.body.data.total).toBe(1);
      expect(res.body.message).toBe('ok');
    });

    it('should return 400 for invalid query params', async () => {
      companyUseCase.getCompanies.mockRejectedValue(new Error('Invalid page'));

      const res = await request(app.getHttpServer())
        .get('/api/v1/companies')
        .query({ page: -1 });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/v1/companies/mine', () => {
    it('should return 200 with my company', async () => {
      companyUseCase.getMyCompany.mockResolvedValue(makeMockCompanyDTO({ name: 'My Corp' }));

      const res = await request(app.getHttpServer())
        .get('/api/v1/companies/mine');

      expect(res.status).toBe(200);
      expect(res.body.code).toBe(0);
      expect(res.body.data.id).toBe('company-1');
      expect(res.body.message).toBe('ok');
    });

    it('should return 404 when company not found', async () => {
      companyUseCase.getMyCompany.mockRejectedValue(new Error('Company not found'));

      const res = await request(app.getHttpServer())
        .get('/api/v1/companies/mine');

      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/v1/companies/:id', () => {
    it('should return 200 with company', async () => {
      companyUseCase.getCompany.mockResolvedValue(makeMockCompanyDTO());

      const res = await request(app.getHttpServer())
        .get('/api/v1/companies/company-1');

      expect(res.status).toBe(200);
      expect(res.body.code).toBe(0);
      expect(res.body.data.id).toBe('company-1');
      expect(res.body.message).toBe('ok');
    });

    it('should return 404 when company not found', async () => {
      companyUseCase.getCompany.mockRejectedValue(new Error('Company not found'));

      const res = await request(app.getHttpServer())
        .get('/api/v1/companies/nonexistent');

      expect(res.status).toBe(404);
    });
  });

  describe('PATCH /api/v1/companies/:id', () => {
    it('should return 200 with updated company', async () => {
      companyUseCase.updateCompany.mockResolvedValue(makeMockCompanyDTO({ name: 'Updated Corp' }));

      const res = await request(app.getHttpServer())
        .patch('/api/v1/companies/company-1')
        .send({ name: 'Updated Corp' });

      expect(res.status).toBe(200);
      expect(res.body.code).toBe(0);
      expect(res.body.data.name).toBe('Updated Corp');
      expect(res.body.message).toBe('ok');
    });

    it('should return 404 when company not found', async () => {
      companyUseCase.updateCompany.mockRejectedValue(new Error('Company not found'));

      const res = await request(app.getHttpServer())
        .patch('/api/v1/companies/nonexistent')
        .send({ name: 'Updated Corp' });

      expect(res.status).toBe(404);
    });

    it('should return 400 for invalid body', async () => {
      companyUseCase.updateCompany.mockRejectedValue(new Error('Validation failed'));

      const res = await request(app.getHttpServer())
        .patch('/api/v1/companies/company-1')
        .send({ name: '' });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/v1/companies/:id/disable', () => {
    it('should return 200 on success', async () => {
      companyUseCase.disableCompany.mockResolvedValue(undefined);

      const res = await request(app.getHttpServer())
        .post('/api/v1/companies/company-1/disable');

      expect(res.status).toBe(200);
      expect(res.body.code).toBe(0);
      expect(res.body.message).toBe('ok');
    });

    it('should return 404 when company not found', async () => {
      companyUseCase.disableCompany.mockRejectedValue(new Error('Company not found'));

      const res = await request(app.getHttpServer())
        .post('/api/v1/companies/nonexistent/disable');

      expect(res.status).toBe(404);
    });

    it('should return 409 when company already disabled', async () => {
      companyUseCase.disableCompany.mockRejectedValue(new Error('Company is already disabled'));

      const res = await request(app.getHttpServer())
        .post('/api/v1/companies/company-1/disable');

      expect(res.status).toBe(409);
    });
  });
});

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, CanActivate, ExecutionContext } from '@nestjs/common';
import request from 'supertest';
import { AdminController } from '../../src/modules/admin/admin.controller';
import { AdminUseCase } from '../../src/modules/admin/application/admin.use-case';

const mockAdminUseCase = {
  getCompanies: jest.fn(),
  createCompany: jest.fn(),
  updateCompany: jest.fn(),
  disableCompany: jest.fn(),
  getUsers: jest.fn(),
  toggleUserStatus: jest.fn(),
  getStats: jest.fn(),
};

const mockJwtAuthGuard: CanActivate = {
  canActivate: (ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    req.user = { id: 'u1', role: 'ADMIN' };
    return true;
  },
};

const mockRolesGuard: CanActivate = {
  canActivate: () => true,
};

describe('AdminController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AdminController],
      providers: [
        { provide: AdminUseCase, useValue: mockAdminUseCase },
      ],
    })
      .overrideGuard(require('../../src/common/guards/jwt-auth.guard').JwtAuthGuard)
      .useValue(mockJwtAuthGuard)
      .overrideGuard(require('../../src/common/guards/roles.guard').RolesGuard)
      .useValue(mockRolesGuard)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /api/v1/admin/companies', () => {
    it('should return paginated companies', async () => {
      const mockItems = [{ id: '1', name: 'Acme', logo: null, description: null, scale: null, industry: null, address: null, website: null, status: 'ACTIVE', createdAt: new Date(), updatedAt: new Date() }];
      mockAdminUseCase.getCompanies.mockResolvedValue({ items: mockItems, total: 1 });

      const res = await request(app.getHttpServer())
        .get('/api/v1/admin/companies')
        .query({ page: '1', pageSize: '5' });

      expect(res.status).toBe(200);
      expect(res.body.items).toHaveLength(1);
      expect(mockAdminUseCase.getCompanies).toHaveBeenCalledWith(1, 5, undefined);
    });

    it('should pass search query parameter', async () => {
      mockAdminUseCase.getCompanies.mockResolvedValue({ items: [], total: 0 });

      await request(app.getHttpServer())
        .get('/api/v1/admin/companies')
        .query({ search: 'Acme' });

      expect(mockAdminUseCase.getCompanies).toHaveBeenCalledWith(1, 10, 'Acme');
    });
  });

  describe('POST /api/v1/admin/companies', () => {
    it('should create a company', async () => {
      const dto = { name: 'NewCo', description: 'A new company' };
      const created = { id: '2', name: 'NewCo', logo: null, description: 'A new company', scale: null, industry: null, address: null, website: null, status: 'ACTIVE', createdAt: new Date(), updatedAt: new Date() };
      mockAdminUseCase.createCompany.mockResolvedValue(created);

      const res = await request(app.getHttpServer())
        .post('/api/v1/admin/companies')
        .send(dto);

      expect(res.status).toBe(201);
      expect(res.body.name).toBe('NewCo');
      expect(mockAdminUseCase.createCompany).toHaveBeenCalledWith(dto);
    });

    it('should return 500 on duplicate company name', async () => {
      mockAdminUseCase.createCompany.mockRejectedValue(new Error('Company name already exists'));

      const res = await request(app.getHttpServer())
        .post('/api/v1/admin/companies')
        .send({ name: 'Acme' });

      expect(res.status).toBe(500);
    });
  });

  describe('PATCH /api/v1/admin/companies/:id', () => {
    it('should update a company', async () => {
      const dto = { name: 'UpdatedCo' };
      const updated = { id: '1', name: 'UpdatedCo', logo: null, description: null, scale: null, industry: null, address: null, website: null, status: 'ACTIVE', createdAt: new Date(), updatedAt: new Date() };
      mockAdminUseCase.updateCompany.mockResolvedValue(updated);

      const res = await request(app.getHttpServer())
        .patch('/api/v1/admin/companies/1')
        .send(dto);

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('UpdatedCo');
      expect(mockAdminUseCase.updateCompany).toHaveBeenCalledWith('1', dto);
    });

    it('should return 500 when company not found', async () => {
      mockAdminUseCase.updateCompany.mockRejectedValue(new Error('Company not found'));

      const res = await request(app.getHttpServer())
        .patch('/api/v1/admin/companies/999')
        .send({ name: 'Ghost' });

      expect(res.status).toBe(500);
    });
  });

  describe('POST /api/v1/admin/companies/:id/disable', () => {
    it('should disable a company', async () => {
      mockAdminUseCase.disableCompany.mockResolvedValue(undefined);

      const res = await request(app.getHttpServer())
        .post('/api/v1/admin/companies/1/disable');

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Company disabled');
      expect(mockAdminUseCase.disableCompany).toHaveBeenCalledWith('1', 'u1');
    });
  });

  describe('GET /api/v1/admin/users', () => {
    it('should return paginated users', async () => {
      const mockItems = [{ id: 'u1', phone: '13800138000', name: 'Alice', role: 'CANDIDATE', status: 'ACTIVE', companyId: null, createdAt: new Date(), updatedAt: new Date() }];
      mockAdminUseCase.getUsers.mockResolvedValue({ items: mockItems, total: 1 });

      const res = await request(app.getHttpServer())
        .get('/api/v1/admin/users')
        .query({ page: '1', pageSize: '10', role: 'CANDIDATE' });

      expect(res.status).toBe(200);
      expect(res.body.items).toHaveLength(1);
      expect(mockAdminUseCase.getUsers).toHaveBeenCalledWith(1, 10, 'CANDIDATE');
    });
  });

  describe('PUT /api/v1/admin/users/:id/status', () => {
    it('should toggle user status', async () => {
      mockAdminUseCase.toggleUserStatus.mockResolvedValue(undefined);

      const res = await request(app.getHttpServer())
        .put('/api/v1/admin/users/u1/status');

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('User status toggled');
      expect(mockAdminUseCase.toggleUserStatus).toHaveBeenCalledWith('u1');
    });

    it('should return 500 when user not found', async () => {
      mockAdminUseCase.toggleUserStatus.mockRejectedValue(new Error('User not found'));

      const res = await request(app.getHttpServer())
        .put('/api/v1/admin/users/u999/status');

      expect(res.status).toBe(500);
    });
  });

  describe('GET /api/v1/admin/stats', () => {
    it('should return admin stats', async () => {
      const mockStats = { totalUsers: 100, totalCompanies: 10, totalJobs: 50, totalApplications: 0, recentApplications: 0, todayNewUsers: 0, todayNewApplications: 0 };
      mockAdminUseCase.getStats.mockResolvedValue(mockStats);

      const res = await request(app.getHttpServer())
        .get('/api/v1/admin/stats');

      expect(res.status).toBe(200);
      expect(res.body.totalUsers).toBe(100);
      expect(res.body.totalCompanies).toBe(10);
    });
  });
});

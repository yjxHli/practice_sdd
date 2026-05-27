import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AuthController } from './auth.controller';
import { AuthUseCase } from './application/auth.use-case';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TransformInterceptor } from '../../common/interceptors/transform.interceptor';

function makeMockUserDTO(overrides: Record<string, unknown> = {}) {
  return {
    id: 'user-1',
    phone: '13800138000',
    name: 'Test',
    role: 'CANDIDATE',
    status: 'ACTIVE',
    createdAt: new Date(),
    ...overrides,
  } as any;
}

describe('AuthController (e2e)', () => {
  let app: INestApplication;
  let authUseCase: Record<'register' | 'login' | 'changePassword' | 'getProfile', jest.Mock>;

  beforeAll(async () => {
    authUseCase = {
      register: jest.fn(),
      login: jest.fn(),
      changePassword: jest.fn(),
      getProfile: jest.fn(),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthUseCase, useValue: authUseCase },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalInterceptors(new TransformInterceptor());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/v1/auth/register', () => {
    it('should return 201 with user and token', async () => {
      authUseCase.register.mockResolvedValue({
        user: makeMockUserDTO(),
        token: 'test-token',
      });

      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ phone: '13800138000', password: 'testpass123', role: 'CANDIDATE' });

      expect(res.status).toBe(201);
      expect(res.body.code).toBe(0);
      expect(res.body.data.user).toBeDefined();
      expect(res.body.data.token).toBe('test-token');
      expect(res.body.message).toBe('ok');
    });

    it('should return 400 for invalid body', async () => {
      authUseCase.register.mockRejectedValue(new Error('Validation failed'));

      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({});

      expect(res.status).toBe(400);
    });

    it('should return 409 for duplicate phone', async () => {
      authUseCase.register.mockRejectedValue(new Error('Phone already exists'));

      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ phone: '13800138000', password: 'testpass123', role: 'CANDIDATE' });

      expect(res.status).toBe(409);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should return 200 with user and token', async () => {
      authUseCase.login.mockResolvedValue({
        user: makeMockUserDTO(),
        token: 'test-token',
      });

      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ phone: '13800138000', password: 'testpass123' });

      expect(res.status).toBe(200);
      expect(res.body.code).toBe(0);
      expect(res.body.data.user).toBeDefined();
      expect(res.body.data.token).toBe('test-token');
      expect(res.body.message).toBe('ok');
    });

    it('should return 401 for invalid credentials', async () => {
      authUseCase.login.mockRejectedValue(new Error('Invalid credentials'));

      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ phone: '13800138000', password: 'wrong' });

      expect(res.status).toBe(401);
    });

    it('should return 403 for disabled user', async () => {
      authUseCase.login.mockRejectedValue(new Error('User is disabled'));

      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ phone: '13800138000', password: 'testpass123' });

      expect(res.status).toBe(403);
    });

    it('should return 400 for invalid body', async () => {
      authUseCase.login.mockRejectedValue(new Error('Validation failed'));

      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({});

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/v1/auth/change-password', () => {
    it('should return 200 on success', async () => {
      authUseCase.changePassword.mockResolvedValue(undefined);

      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/change-password')
        .send({ oldPassword: 'oldpass', newPassword: 'newpass123' });

      expect(res.status).toBe(200);
      expect(res.body.code).toBe(0);
      expect(res.body.message).toBe('ok');
    });

    it('should return 400 for invalid old password', async () => {
      authUseCase.changePassword.mockRejectedValue(new Error('Invalid old password'));

      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/change-password')
        .send({ oldPassword: 'wrong', newPassword: 'newpass123' });

      expect(res.status).toBe(400);
    });

    it('should return 404 for user not found', async () => {
      authUseCase.changePassword.mockRejectedValue(new Error('User not found'));

      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/change-password')
        .send({ oldPassword: 'oldpass', newPassword: 'newpass123' });

      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/v1/auth/profile', () => {
    it('should return 200 with user profile', async () => {
      authUseCase.getProfile.mockResolvedValue(makeMockUserDTO());

      const res = await request(app.getHttpServer())
        .get('/api/v1/auth/profile');

      expect(res.status).toBe(200);
      expect(res.body.code).toBe(0);
      expect(res.body.data.id).toBe('user-1');
      expect(res.body.message).toBe('ok');
    });

    it('should return 404 for user not found', async () => {
      authUseCase.getProfile.mockRejectedValue(new Error('User not found'));

      const res = await request(app.getHttpServer())
        .get('/api/v1/auth/profile');

      expect(res.status).toBe(404);
    });
  });
});

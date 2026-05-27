import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ExecutionContext } from '@nestjs/common';
import request from 'supertest';
import { ResumesController } from '@/modules/resumes/resumes.controller';
import { ResumeUseCase } from '@/modules/resumes/application/resume.use-case';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

describe('ResumesController (e2e)', () => {
  let app: INestApplication;
  let useCase: {
    createResume: jest.Mock;
    updateResume: jest.Mock;
    deleteResume: jest.Mock;
    setDefault: jest.Mock;
    getResume: jest.Mock;
    getMyResumes: jest.Mock;
    uploadAttachment: jest.Mock;
  };

  const mockUser = { id: 'user-1' };

  beforeAll(async () => {
    useCase = {
      createResume: jest.fn(),
      updateResume: jest.fn(),
      deleteResume: jest.fn(),
      setDefault: jest.fn(),
      getResume: jest.fn(),
      getMyResumes: jest.fn(),
      uploadAttachment: jest.fn(),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [ResumesController],
      providers: [
        { provide: ResumeUseCase, useValue: useCase },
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

  describe('POST /api/v1/resumes', () => {
    const createDto = { name: 'My Resume' };

    it('should create a resume', async () => {
      useCase.createResume.mockResolvedValue({ id: 'r1', userId: 'user-1', name: 'My Resume' });

      const res = await request(app.getHttpServer())
        .post('/api/v1/resumes')
        .send(createDto)
        .expect(201);

      expect(res.body.code).toBe(0);
      expect(res.body.data.id).toBe('r1');
      expect(useCase.createResume).toHaveBeenCalledWith('user-1', createDto);
    });

    it('should return 400 when name is missing', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/resumes')
        .send({})
        .expect(400);
    });
  });

  describe('GET /api/v1/resumes', () => {
    it('should return my resumes', async () => {
      useCase.getMyResumes.mockResolvedValue([{ id: 'r1', name: 'A' }, { id: 'r2', name: 'B' }]);

      const res = await request(app.getHttpServer())
        .get('/api/v1/resumes')
        .expect(200);

      expect(res.body.code).toBe(0);
      expect(res.body.data).toHaveLength(2);
      expect(useCase.getMyResumes).toHaveBeenCalledWith('user-1');
    });
  });

  describe('GET /api/v1/resumes/:id', () => {
    it('should return resume by id', async () => {
      useCase.getResume.mockResolvedValue({ id: 'r1', name: 'My Resume' });

      const res = await request(app.getHttpServer())
        .get('/api/v1/resumes/r1')
        .expect(200);

      expect(res.body.code).toBe(0);
      expect(res.body.data.id).toBe('r1');
    });

    it('should return 404 when resume not found', async () => {
      useCase.getResume.mockRejectedValue(new Error('Resume not found'));

      await request(app.getHttpServer())
        .get('/api/v1/resumes/nonexistent')
        .expect(404);
    });
  });

  describe('PUT /api/v1/resumes/:id', () => {
    it('should update a resume', async () => {
      useCase.updateResume.mockResolvedValue({ id: 'r1', name: 'Updated' });

      const res = await request(app.getHttpServer())
        .put('/api/v1/resumes/r1')
        .send({ name: 'Updated' })
        .expect(200);

      expect(res.body.code).toBe(0);
      expect(useCase.updateResume).toHaveBeenCalledWith('r1', 'user-1', { name: 'Updated' });
    });

    it('should return 404 when resume not found', async () => {
      useCase.updateResume.mockRejectedValue(new Error('Resume not found'));

      await request(app.getHttpServer())
        .put('/api/v1/resumes/nonexistent')
        .send({ name: 'X' })
        .expect(404);
    });

    it('should return 403 when unauthorized', async () => {
      useCase.updateResume.mockRejectedValue(new Error('Unauthorized'));

      await request(app.getHttpServer())
        .put('/api/v1/resumes/r1')
        .send({ name: 'X' })
        .expect(403);
    });
  });

  describe('DELETE /api/v1/resumes/:id', () => {
    it('should delete a resume', async () => {
      useCase.deleteResume.mockResolvedValue(undefined);

      const res = await request(app.getHttpServer())
        .delete('/api/v1/resumes/r1')
        .expect(200);

      expect(res.body.code).toBe(0);
      expect(useCase.deleteResume).toHaveBeenCalledWith('r1', 'user-1');
    });

    it('should return 404 when resume not found', async () => {
      useCase.deleteResume.mockRejectedValue(new Error('Resume not found'));

      await request(app.getHttpServer())
        .delete('/api/v1/resumes/nonexistent')
        .expect(404);
    });

    it('should return 403 when unauthorized', async () => {
      useCase.deleteResume.mockRejectedValue(new Error('Unauthorized'));

      await request(app.getHttpServer())
        .delete('/api/v1/resumes/r1')
        .expect(403);
    });
  });

  describe('PUT /api/v1/resumes/:id/default', () => {
    it('should set resume as default', async () => {
      useCase.setDefault.mockResolvedValue(undefined);

      const res = await request(app.getHttpServer())
        .put('/api/v1/resumes/r1/default')
        .expect(200);

      expect(res.body.code).toBe(0);
      expect(useCase.setDefault).toHaveBeenCalledWith('r1', 'user-1');
    });

    it('should return 404 when resume not found', async () => {
      useCase.setDefault.mockRejectedValue(new Error('Resume not found'));

      await request(app.getHttpServer())
        .put('/api/v1/resumes/nonexistent/default')
        .expect(404);
    });

    it('should return 403 when unauthorized', async () => {
      useCase.setDefault.mockRejectedValue(new Error('Unauthorized'));

      await request(app.getHttpServer())
        .put('/api/v1/resumes/r1/default')
        .expect(403);
    });
  });

  describe('PUT /api/v1/resumes/:id/attachment', () => {
    it('should upload attachment', async () => {
      useCase.uploadAttachment.mockResolvedValue({ id: 'r1', attachment: 'https://cdn.example.com/file.pdf' });

      const res = await request(app.getHttpServer())
        .put('/api/v1/resumes/r1/attachment')
        .send({ attachment: 'https://cdn.example.com/file.pdf' })
        .expect(200);

      expect(res.body.code).toBe(0);
      expect(useCase.uploadAttachment).toHaveBeenCalledWith('r1', 'user-1', 'https://cdn.example.com/file.pdf');
    });

    it('should return 400 when attachment is missing', async () => {
      await request(app.getHttpServer())
        .put('/api/v1/resumes/r1/attachment')
        .send({})
        .expect(400);
    });

    it('should return 404 when resume not found', async () => {
      useCase.uploadAttachment.mockRejectedValue(new Error('Resume not found'));

      await request(app.getHttpServer())
        .put('/api/v1/resumes/nonexistent/attachment')
        .send({ attachment: 'file.pdf' })
        .expect(404);
    });

    it('should return 403 when unauthorized', async () => {
      useCase.uploadAttachment.mockRejectedValue(new Error('Unauthorized'));

      await request(app.getHttpServer())
        .put('/api/v1/resumes/r1/attachment')
        .send({ attachment: 'file.pdf' })
        .expect(403);
    });
  });
});

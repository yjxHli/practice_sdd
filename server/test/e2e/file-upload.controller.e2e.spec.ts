import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, CanActivate, ExecutionContext } from '@nestjs/common';
import request from 'supertest';
import { FileUploadController } from '../../src/modules/upload/file-upload.controller';
import { FileUploadUseCase } from '../../src/modules/upload/application/upload.use-case';

const mockFileUploadUseCase = {
  uploadImage: jest.fn(),
  uploadAttachment: jest.fn(),
  deleteFile: jest.fn(),
};

const mockJwtAuthGuard: CanActivate = {
  canActivate: (ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    req.user = { id: 'u1', phone: '13800138000', role: 'CANDIDATE', companyId: null };
    return true;
  },
};

describe('FileUploadController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [FileUploadController],
      providers: [
        { provide: FileUploadUseCase, useValue: mockFileUploadUseCase },
      ],
    })
      .overrideGuard(require('../../src/common/guards/jwt-auth.guard').JwtAuthGuard)
      .useValue(mockJwtAuthGuard)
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

  describe('POST /api/v1/upload/image', () => {
    it('should upload an image', async () => {
      const mockResult = {
        url: '/uploads/test-123.jpg',
        originalName: 'photo.jpg',
        size: 1024,
        mimeType: 'image/jpeg',
      };
      mockFileUploadUseCase.uploadImage.mockResolvedValue(mockResult);

      const res = await request(app.getHttpServer())
        .post('/api/v1/upload/image')
        .attach('file', Buffer.from('test-image-content'), 'photo.jpg');

      expect(res.status).toBe(201);
      expect(res.body).toEqual(mockResult);
      expect(mockFileUploadUseCase.uploadImage).toHaveBeenCalled();
    });

    it('should return 500 when file type is invalid', async () => {
      mockFileUploadUseCase.uploadImage.mockRejectedValue(new Error('Invalid image type'));

      const res = await request(app.getHttpServer())
        .post('/api/v1/upload/image')
        .attach('file', Buffer.from('test'), 'doc.pdf');

      expect(res.status).toBe(500);
    });
  });

  describe('POST /api/v1/upload/attachment', () => {
    it('should upload an attachment', async () => {
      const mockResult = {
        url: '/uploads/test-456.pdf',
        originalName: 'resume.pdf',
        size: 2048,
        mimeType: 'application/pdf',
      };
      mockFileUploadUseCase.uploadAttachment.mockResolvedValue(mockResult);

      const res = await request(app.getHttpServer())
        .post('/api/v1/upload/attachment')
        .attach('file', Buffer.from('test-pdf-content'), 'resume.pdf');

      expect(res.status).toBe(201);
      expect(res.body).toEqual(mockResult);
      expect(mockFileUploadUseCase.uploadAttachment).toHaveBeenCalled();
    });

    it('should return 500 when file is too large', async () => {
      mockFileUploadUseCase.uploadAttachment.mockRejectedValue(new Error('File too large'));

      const res = await request(app.getHttpServer())
        .post('/api/v1/upload/attachment')
        .attach('file', Buffer.from('large'), 'huge.pdf');

      expect(res.status).toBe(500);
    });
  });

  describe('DELETE /api/v1/upload/:path', () => {
    it('should delete a file', async () => {
      mockFileUploadUseCase.deleteFile.mockResolvedValue(undefined);

      const res = await request(app.getHttpServer())
        .delete('/api/v1/upload/uploads/test-file.pdf');

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('File deleted');
      expect(mockFileUploadUseCase.deleteFile).toHaveBeenCalledWith('uploads/test-file.pdf');
    });

    it('should return 500 when file not found', async () => {
      mockFileUploadUseCase.deleteFile.mockRejectedValue(new Error('File not found'));

      const res = await request(app.getHttpServer())
        .delete('/api/v1/upload/uploads/non-existent.pdf');

      expect(res.status).toBe(500);
    });
  });
});

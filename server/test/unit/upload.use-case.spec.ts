import { describe, it, expect, beforeEach } from '@jest/globals';
import { FileUploadUseCase } from '../../src/modules/upload/application/upload.use-case';

interface TestFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
  filename?: string;
}

function makeFile(overrides: Partial<TestFile> = {}): TestFile {
  return {
    originalname: overrides.originalname ?? 'test.jpg',
    mimetype: overrides.mimetype ?? 'image/jpeg',
    size: overrides.size ?? 1024,
    buffer: overrides.buffer ?? Buffer.from('test-content'),
    filename: overrides.filename,
  };
}

describe('FileUploadUseCase', () => {
  let uploadedPaths: Set<string>;
  let useCase: FileUploadUseCase;

  beforeEach(() => {
    uploadedPaths = new Set<string>();
    useCase = new FileUploadUseCase((path: string) => uploadedPaths.has(path));
  });

  function trackPath(path: string) {
    uploadedPaths.add(path);
  }

  describe('uploadImage', () => {
    it('should accept jpg images', async () => {
      const file = makeFile({ originalname: 'photo.jpg', mimetype: 'image/jpeg', size: 500 * 1024 });

      const result = await useCase.uploadImage(file);
      trackPath(result.url);

      expect(result.originalName).toBe('photo.jpg');
      expect(result.mimeType).toBe('image/jpeg');
      expect(result.size).toBe(500 * 1024);
      expect(result.url).toMatch(/\.jpg$/);
    });

    it('should accept png images', async () => {
      const file = makeFile({ originalname: 'icon.png', mimetype: 'image/png', size: 200 * 1024 });

      const result = await useCase.uploadImage(file);

      expect(result.originalName).toBe('icon.png');
      expect(result.mimeType).toBe('image/png');
      expect(result.url).toMatch(/\.png$/);
    });

    it('should accept webp images', async () => {
      const file = makeFile({ originalname: 'banner.webp', mimetype: 'image/webp', size: 300 * 1024 });

      const result = await useCase.uploadImage(file);

      expect(result.originalName).toBe('banner.webp');
      expect(result.mimeType).toBe('image/webp');
      expect(result.url).toMatch(/\.webp$/);
    });

    it('should reject pdf files as images', async () => {
      const file = makeFile({ originalname: 'doc.pdf', mimetype: 'application/pdf', size: 1024 });

      await expect(useCase.uploadImage(file)).rejects.toThrow('Invalid image type');
    });

    it('should reject exe files as images', async () => {
      const file = makeFile({ originalname: 'virus.exe', mimetype: 'application/x-msdownload', size: 1024 });

      await expect(useCase.uploadImage(file)).rejects.toThrow('Invalid image type');
    });

    it('should reject files over 2MB', async () => {
      const file = makeFile({ originalname: 'large.jpg', mimetype: 'image/jpeg', size: 2 * 1024 * 1024 + 1 });

      await expect(useCase.uploadImage(file)).rejects.toThrow('File too large');
    });

    it('should accept files at exactly 2MB', async () => {
      const file = makeFile({ originalname: 'exact.jpg', mimetype: 'image/jpeg', size: 2 * 1024 * 1024 });

      const result = await useCase.uploadImage(file);

      expect(result.originalName).toBe('exact.jpg');
      expect(result.size).toBe(2 * 1024 * 1024);
    });
  });

  describe('uploadAttachment', () => {
    it('should accept pdf attachments', async () => {
      const file = makeFile({ originalname: 'resume.pdf', mimetype: 'application/pdf', size: 1024 });

      const result = await useCase.uploadAttachment(file);

      expect(result.originalName).toBe('resume.pdf');
      expect(result.mimeType).toBe('application/pdf');
      expect(result.url).toMatch(/\.pdf$/);
    });

    it('should accept doc attachments', async () => {
      const file = makeFile({ originalname: 'letter.doc', mimetype: 'application/msword', size: 1024 });

      const result = await useCase.uploadAttachment(file);

      expect(result.originalName).toBe('letter.doc');
      expect(result.mimeType).toBe('application/msword');
      expect(result.url).toMatch(/\.doc$/);
    });

    it('should accept docx attachments', async () => {
      const file = makeFile({
        originalname: 'letter.docx',
        mimetype: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        size: 1024,
      });

      const result = await useCase.uploadAttachment(file);

      expect(result.originalName).toBe('letter.docx');
      expect(result.mimeType).toBe('application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      expect(result.url).toMatch(/\.docx$/);
    });

    it('should accept jpg as attachment', async () => {
      const file = makeFile({ originalname: 'photo.jpg', mimetype: 'image/jpeg', size: 1024 });

      const result = await useCase.uploadAttachment(file);

      expect(result.mimeType).toBe('image/jpeg');
      expect(result.url).toMatch(/\.jpg$/);
    });

    it('should accept png as attachment', async () => {
      const file = makeFile({ originalname: 'photo.png', mimetype: 'image/png', size: 1024 });

      const result = await useCase.uploadAttachment(file);

      expect(result.mimeType).toBe('image/png');
      expect(result.url).toMatch(/\.png$/);
    });

    it('should accept webp as attachment', async () => {
      const file = makeFile({ originalname: 'photo.webp', mimetype: 'image/webp', size: 1024 });

      const result = await useCase.uploadAttachment(file);

      expect(result.mimeType).toBe('image/webp');
      expect(result.url).toMatch(/\.webp$/);
    });

    it('should reject exe files as attachments', async () => {
      const file = makeFile({ originalname: 'malware.exe', mimetype: 'application/x-msdownload', size: 1024 });

      await expect(useCase.uploadAttachment(file)).rejects.toThrow('Invalid file type');
    });

    it('should reject zip files as attachments', async () => {
      const file = makeFile({ originalname: 'archive.zip', mimetype: 'application/zip', size: 1024 });

      await expect(useCase.uploadAttachment(file)).rejects.toThrow('Invalid file type');
    });

    it('should reject files over 10MB', async () => {
      const file = makeFile({ originalname: 'huge.pdf', mimetype: 'application/pdf', size: 10 * 1024 * 1024 + 1 });

      await expect(useCase.uploadAttachment(file)).rejects.toThrow('File too large');
    });

    it('should accept files at exactly 10MB', async () => {
      const file = makeFile({ originalname: 'exact.pdf', mimetype: 'application/pdf', size: 10 * 1024 * 1024 });

      const result = await useCase.uploadAttachment(file);

      expect(result.originalName).toBe('exact.pdf');
      expect(result.size).toBe(10 * 1024 * 1024);
    });

    it('should preserve original file extension from originalname', async () => {
      const file = makeFile({ originalname: 'report.DOCX', mimetype: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 1024 });

      const result = await useCase.uploadAttachment(file);

      expect(result.url).toMatch(/\.docx$/);
    });
  });

  describe('deleteFile', () => {
    it('should resolve when file path is known', async () => {
      uploadedPaths.add('/uploads/test-file.pdf');

      await expect(useCase.deleteFile('/uploads/test-file.pdf')).resolves.toBeUndefined();
    });

    it('should throw when file path is not found', async () => {
      await expect(useCase.deleteFile('/uploads/non-existent.pdf')).rejects.toThrow('File not found');
    });
  });
});

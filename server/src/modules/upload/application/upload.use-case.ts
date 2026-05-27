import { Injectable, Optional } from '@nestjs/common';

const IMAGE_MIME_WHITELIST = ['image/jpeg', 'image/png', 'image/webp'];

const ATTACHMENT_MIME_WHITELIST = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const IMAGE_SIZE_LIMIT = 2 * 1024 * 1024;
const ATTACHMENT_SIZE_LIMIT = 10 * 1024 * 1024;

export interface FileInput {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
  filename?: string;
}

export interface UploadResult {
  url: string;
  originalName: string;
  size: number;
  mimeType: string;
}

function generateId(): string {
  return Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 10);
}

function extractExtension(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  if (lastDot < 0) return '';
  return filename.substring(lastDot + 1).toLowerCase();
}

function generateFileName(originalname: string): string {
  const ext = extractExtension(originalname);
  const id = generateId();
  return ext ? `${id}.${ext}` : id;
}

function checkMime(whitelist: string[], mimetype: string, errorMessage: string): void {
  if (!whitelist.includes(mimetype)) {
    throw new Error(errorMessage);
  }
}

function checkSize(size: number, limit: number): void {
  if (size > limit) {
    throw new Error('File too large');
  }
}

@Injectable()
export class FileUploadUseCase {
  constructor(@Optional() private readonly fileExists?: (path: string) => boolean) {}

  async uploadImage(file: FileInput): Promise<UploadResult> {
    checkMime(IMAGE_MIME_WHITELIST, file.mimetype, 'Invalid image type');
    checkSize(file.size, IMAGE_SIZE_LIMIT);

    const filename = generateFileName(file.originalname);

    return {
      url: `/uploads/${filename}`,
      originalName: file.originalname,
      size: file.size,
      mimeType: file.mimetype,
    };
  }

  async uploadAttachment(file: FileInput): Promise<UploadResult> {
    checkMime(ATTACHMENT_MIME_WHITELIST, file.mimetype, 'Invalid file type');
    checkSize(file.size, ATTACHMENT_SIZE_LIMIT);

    const filename = generateFileName(file.originalname);

    return {
      url: `/uploads/${filename}`,
      originalName: file.originalname,
      size: file.size,
      mimeType: file.mimetype,
    };
  }

  async deleteFile(filePath: string): Promise<void> {
    if (this.fileExists && !this.fileExists(filePath)) {
      throw new Error('File not found');
    }
  }
}

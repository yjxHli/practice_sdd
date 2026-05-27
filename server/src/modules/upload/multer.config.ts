import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import * as crypto from 'crypto';
import { Request } from 'express';
import { FileFilterCallback } from 'multer';

export const IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'];
export const ATTACHMENT_MIMES = [...IMAGE_MIMES, 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

export const imageMulterOptions = {
  storage: diskStorage({
    destination: (_req, _file, cb) => {
      const dir = join(__dirname, '..', '..', '..', '..', 'uploads', 'images');
      if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (_req, file, cb) => {
      const ext = extname(file.originalname);
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    if (IMAGE_MIMES.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only jpg/png/webp images allowed'));
  },
};

export const attachmentMulterOptions = {
  storage: diskStorage({
    destination: (_req, _file, cb) => {
      const dir = join(__dirname, '..', '..', '..', '..', 'uploads', 'attachments');
      if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (_req, file, cb) => {
      const ext = extname(file.originalname);
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    if (ATTACHMENT_MIMES.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only jpg/png/webp/pdf/doc/docx files allowed'));
  },
};

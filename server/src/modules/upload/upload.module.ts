import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { FileUploadController } from './file-upload.controller';
import { FileUploadUseCase } from './application/upload.use-case';
import { imageMulterOptions, attachmentMulterOptions } from './multer.config';

@Module({
  imports: [MulterModule.register({ dest: './uploads' })],
  controllers: [FileUploadController],
  providers: [FileUploadUseCase],
})
export class UploadModule {}

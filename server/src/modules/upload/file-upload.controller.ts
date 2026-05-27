import {
  Controller,
  Post,
  Delete,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { FileUploadUseCase, FileInput } from './application/upload.use-case';

@ApiTags('File Upload')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/upload')
export class FileUploadController {
  constructor(private readonly fileUploadUseCase: FileUploadUseCase) {}

  @Post('image')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload an image' })
  @ApiConsumes('multipart/form-data')
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    const input: FileInput = {
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      buffer: file.buffer,
      filename: file.filename,
    };
    return this.fileUploadUseCase.uploadImage(input);
  }

  @Post('attachment')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload an attachment' })
  @ApiConsumes('multipart/form-data')
  async uploadAttachment(@UploadedFile() file: Express.Multer.File) {
    const input: FileInput = {
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      buffer: file.buffer,
      filename: file.filename,
    };
    return this.fileUploadUseCase.uploadAttachment(input);
  }

  @Delete('*')
  @ApiOperation({ summary: 'Delete an uploaded file' })
  async deleteFile(@Param('0') path: string) {
    await this.fileUploadUseCase.deleteFile(path);
    return { message: 'File deleted' };
  }
}

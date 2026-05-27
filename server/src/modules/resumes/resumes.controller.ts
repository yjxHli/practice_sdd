import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  HttpException,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ResumeUseCase } from './application/resume.use-case';
import { CreateResumeDto, UpdateResumeDto } from './application/resume.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Resumes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/resumes')
export class ResumesController {
  constructor(private readonly resumeUseCase: ResumeUseCase) {}

  @Post()
  @HttpCode(201)
  @ApiOperation({ summary: 'Create a new resume' })
  async create(
    @CurrentUser('id') userId: string,
    @Body() body: CreateResumeDto,
  ) {
    if (!body.name) {
      throw new BadRequestException('name is required');
    }
    try {
      const resume = await this.resumeUseCase.createResume(userId, body);
      return { code: 0, data: resume, message: 'ok' };
    } catch (e: any) {
      throw new BadRequestException(e.message);
    }
  }

  @Get()
  @ApiOperation({ summary: 'List my resumes' })
  async myList(@CurrentUser('id') userId: string) {
    try {
      const resumes = await this.resumeUseCase.getMyResumes(userId);
      return { code: 0, data: resumes, message: 'ok' };
    } catch (e: any) {
      throw new BadRequestException(e.message);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get resume by ID' })
  async getById(@Param('id') id: string) {
    try {
      const resume = await this.resumeUseCase.getResume(id);
      return { code: 0, data: resume, message: 'ok' };
    } catch (e: any) {
      if (e.message === 'Resume not found') {
        throw new HttpException(e.message, HttpStatus.NOT_FOUND);
      }
      throw new BadRequestException(e.message);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a resume' })
  async update(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() body: UpdateResumeDto,
  ) {
    try {
      const resume = await this.resumeUseCase.updateResume(id, userId, body);
      return { code: 0, data: resume, message: 'ok' };
    } catch (e: any) {
      if (e.message === 'Resume not found') {
        throw new HttpException(e.message, HttpStatus.NOT_FOUND);
      }
      if (e.message === 'Unauthorized') {
        throw new HttpException(e.message, HttpStatus.FORBIDDEN);
      }
      throw new BadRequestException(e.message);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a resume' })
  async delete(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    try {
      await this.resumeUseCase.deleteResume(id, userId);
      return { code: 0, message: 'ok' };
    } catch (e: any) {
      if (e.message === 'Resume not found') {
        throw new HttpException(e.message, HttpStatus.NOT_FOUND);
      }
      if (e.message === 'Unauthorized') {
        throw new HttpException(e.message, HttpStatus.FORBIDDEN);
      }
      throw new BadRequestException(e.message);
    }
  }

  @Put(':id/default')
  @ApiOperation({ summary: 'Set resume as default' })
  async setDefault(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    try {
      await this.resumeUseCase.setDefault(id, userId);
      return { code: 0, message: 'ok' };
    } catch (e: any) {
      if (e.message === 'Resume not found') {
        throw new HttpException(e.message, HttpStatus.NOT_FOUND);
      }
      if (e.message === 'Unauthorized') {
        throw new HttpException(e.message, HttpStatus.FORBIDDEN);
      }
      throw new BadRequestException(e.message);
    }
  }

  @Put(':id/attachment')
  @ApiOperation({ summary: 'Upload attachment to resume' })
  async uploadAttachment(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() body: { attachment: string },
  ) {
    if (!body.attachment) {
      throw new BadRequestException('attachment is required');
    }
    try {
      const resume = await this.resumeUseCase.uploadAttachment(id, userId, body.attachment);
      return { code: 0, data: resume, message: 'ok' };
    } catch (e: any) {
      if (e.message === 'Resume not found') {
        throw new HttpException(e.message, HttpStatus.NOT_FOUND);
      }
      if (e.message === 'Unauthorized') {
        throw new HttpException(e.message, HttpStatus.FORBIDDEN);
      }
      throw new BadRequestException(e.message);
    }
  }
}

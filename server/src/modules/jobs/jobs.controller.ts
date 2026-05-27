import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpException,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JobUseCase } from './application/job.use-case';
import { CreateJobDto, UpdateJobDto } from './application/job.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CompanyGuard } from '../../common/guards/company.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Jobs')
@ApiBearerAuth()
@Controller('api/v1/jobs')
export class JobsController {
  constructor(private readonly jobUseCase: JobUseCase) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new job posting (HR)' })
  async create(
    @CurrentUser('companyId') companyId: string,
    @Body() body: CreateJobDto,
  ) {
    if (!body.title || !body.type) {
      throw new BadRequestException('title and type are required');
    }
    try {
      const job = await this.jobUseCase.createJob(companyId, body);
      return { code: 0, data: job, message: 'ok' };
    } catch (e: any) {
      throw new BadRequestException(e.message);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Public job listing with filters' })
  async list(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('type') type?: string,
    @Query('keyword') keyword?: string,
    @Query('companyId') companyId?: string,
  ) {
    try {
      const p = page ? Number(page) : 1;
      const ps = pageSize ? Number(pageSize) : 10;
      const result = await this.jobUseCase.getJobs(p, ps, { type, keyword, companyId });
      return { code: 0, data: result, message: 'ok' };
    } catch (e: any) {
      throw new BadRequestException(e.message);
    }
  }

  @Get('company')
  @UseGuards(JwtAuthGuard, CompanyGuard)
  @ApiOperation({ summary: 'List jobs for my company (HR)' })
  async myCompanyJobs(
    @CurrentUser('companyId') companyId: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
  ) {
    try {
      const p = page ? Number(page) : 1;
      const ps = pageSize ? Number(pageSize) : 10;
      const result = await this.jobUseCase.getMyCompanyJobs(companyId, p, ps);
      return { code: 0, data: result, message: 'ok' };
    } catch (e: any) {
      throw new BadRequestException(e.message);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get job details (public)' })
  async getById(@Param('id') id: string) {
    try {
      const job = await this.jobUseCase.getJob(id);
      return { code: 0, data: job, message: 'ok' };
    } catch (e: any) {
      if (e.message === 'Job not found') {
        throw new HttpException(e.message, HttpStatus.NOT_FOUND);
      }
      throw new BadRequestException(e.message);
    }
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, CompanyGuard)
  @ApiOperation({ summary: 'Update a job posting (HR)' })
  async update(
    @Param('id') id: string,
    @CurrentUser('companyId') companyId: string,
    @Body() body: UpdateJobDto,
  ) {
    try {
      const job = await this.jobUseCase.updateJob(id, companyId, body);
      return { code: 0, data: job, message: 'ok' };
    } catch (e: any) {
      if (e.message === 'Job not found') {
        throw new HttpException(e.message, HttpStatus.NOT_FOUND);
      }
      if (e.message === 'Forbidden') {
        throw new HttpException(e.message, HttpStatus.FORBIDDEN);
      }
      throw new BadRequestException(e.message);
    }
  }

  @Patch(':id/activate')
  @UseGuards(JwtAuthGuard, CompanyGuard)
  @ApiOperation({ summary: 'Activate a job posting (HR)' })
  async activate(
    @Param('id') id: string,
    @CurrentUser('companyId') companyId: string,
  ) {
    try {
      await this.jobUseCase.activateJob(id, companyId);
      return { code: 0, message: 'ok' };
    } catch (e: any) {
      if (e.message === 'Job not found') {
        throw new HttpException(e.message, HttpStatus.NOT_FOUND);
      }
      if (e.message === 'Forbidden') {
        throw new HttpException(e.message, HttpStatus.FORBIDDEN);
      }
      throw new BadRequestException(e.message);
    }
  }

  @Patch(':id/deactivate')
  @UseGuards(JwtAuthGuard, CompanyGuard)
  @ApiOperation({ summary: 'Deactivate a job posting (HR)' })
  async deactivate(
    @Param('id') id: string,
    @CurrentUser('companyId') companyId: string,
  ) {
    try {
      await this.jobUseCase.deactivateJob(id, companyId);
      return { code: 0, message: 'ok' };
    } catch (e: any) {
      if (e.message === 'Job not found') {
        throw new HttpException(e.message, HttpStatus.NOT_FOUND);
      }
      if (e.message === 'Forbidden') {
        throw new HttpException(e.message, HttpStatus.FORBIDDEN);
      }
      throw new BadRequestException(e.message);
    }
  }
}

import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsInt, IsPositive, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { CompanyGuard } from '@/common/guards/company.guard';
import { ApplicationUseCase } from './application/application.use-case';

class SubmitApplicationBody {
  @IsString()
  jobId: string;

  @IsString()
  resumeId: string;
}

class PaginationQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  pageSize?: number;
}

class CompanyApplicationsQuery extends PaginationQuery {
  @IsOptional()
  @IsString()
  status?: string;
}

class InterviewInviteBody {
  @IsDateString()
  interviewTime: string;

  @IsString()
  location: string;

  @IsOptional()
  @IsString()
  interviewer?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

class InterviewResultBody {
  @IsBoolean()
  passed: boolean;

  @IsOptional()
  @IsString()
  feedback?: string;
}

class SendOfferBody {
  @IsString()
  salary: string;

  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsString()
  benefits?: string;
}

class OfferResponseBody {
  @IsBoolean()
  accepted: boolean;

  @IsOptional()
  @IsString()
  reason?: string;
}

@ApiTags('Applications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/applications')
export class ApplicationsController {
  constructor(private readonly useCase: ApplicationUseCase) {}

  @Post()
  @HttpCode(201)
  @ApiOperation({ summary: 'Submit a new application' })
  async submitApplication(
    @CurrentUser('id') candidateId: string,
    @Body() body: SubmitApplicationBody,
  ) {
    return this.useCase.submitApplication(candidateId, body);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get my applications' })
  async getMyApplications(
    @CurrentUser('id') candidateId: string,
    @Query() query: PaginationQuery,
  ) {
    return this.useCase.getMyApplications(
      candidateId,
      query.page ?? 1,
      query.pageSize ?? 10,
    );
  }

  @Get('company')
  @UseGuards(CompanyGuard)
  @ApiOperation({ summary: 'Get company applications' })
  async getCompanyApplications(
    @CurrentUser('companyId') companyId: string,
    @Query() query: CompanyApplicationsQuery,
  ) {
    return this.useCase.getCompanyApplications(
      companyId,
      query.page ?? 1,
      query.pageSize ?? 10,
      query.status,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get application detail' })
  async getApplicationDetail(@Param('id') id: string) {
    return this.useCase.getApplicationDetail(id);
  }

  @Post(':id/view')
  @HttpCode(200)
  @ApiOperation({ summary: 'Mark application as viewed' })
  async markAsViewed(
    @Param('id') id: string,
    @CurrentUser('id') hrId: string,
    @CurrentUser('companyId') companyId: string,
  ) {
    return this.useCase.markAsViewed(id, hrId, companyId);
  }

  @Post(':id/not-suitable')
  @HttpCode(200)
  @ApiOperation({ summary: 'Mark application as not suitable' })
  async markAsNotSuitable(
    @Param('id') id: string,
    @CurrentUser('id') hrId: string,
    @CurrentUser('companyId') companyId: string,
    @Body('reason') reason?: string,
  ) {
    return this.useCase.markAsNotSuitable(id, hrId, companyId, reason);
  }

  @Post(':id/interview-invite')
  @HttpCode(200)
  @ApiOperation({ summary: 'Invite candidate for interview' })
  async inviteInterview(
    @Param('id') id: string,
    @CurrentUser('id') hrId: string,
    @CurrentUser('companyId') companyId: string,
    @Body() body: InterviewInviteBody,
  ) {
    return this.useCase.inviteInterview(id, hrId, companyId, body);
  }

  @Post(':id/interview-result')
  @HttpCode(200)
  @ApiOperation({ summary: 'Record interview result' })
  async recordInterviewResult(
    @Param('id') id: string,
    @CurrentUser('id') hrId: string,
    @CurrentUser('companyId') companyId: string,
    @Body() body: InterviewResultBody,
  ) {
    return this.useCase.recordInterviewResult(id, hrId, companyId, body);
  }

  @Post(':id/send-offer')
  @HttpCode(200)
  @ApiOperation({ summary: 'Send offer to candidate' })
  async sendOffer(
    @Param('id') id: string,
    @CurrentUser('id') hrId: string,
    @CurrentUser('companyId') companyId: string,
    @Body() body: SendOfferBody,
  ) {
    return this.useCase.sendOffer(id, hrId, companyId, body);
  }

  @Post(':id/offer-response')
  @HttpCode(200)
  @ApiOperation({ summary: 'Respond to offer' })
  async respondToOffer(
    @Param('id') id: string,
    @CurrentUser('id') candidateId: string,
    @Body() body: OfferResponseBody,
  ) {
    return this.useCase.respondToOffer(id, candidateId, body);
  }

  @Post(':id/withdraw')
  @HttpCode(200)
  @ApiOperation({ summary: 'Withdraw application' })
  async withdrawApplication(
    @Param('id') id: string,
    @CurrentUser('id') candidateId: string,
  ) {
    return this.useCase.withdrawApplication(id, candidateId);
  }
}

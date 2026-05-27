import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  Param,
  HttpCode,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { ApprovalUseCase } from '@/modules/approvals/application/approval.use-case';

@ApiTags('Approvals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/approvals')
export class ApprovalsController {
  constructor(private readonly approvalUseCase: ApprovalUseCase) {}

  @Post()
  @HttpCode(201)
  @ApiOperation({ summary: 'Create an interview approval request' })
  async create(
    @Body('applicationId') applicationId: string,
    @CurrentUser('id') hrId: string,
  ) {
    return this.approvalUseCase.createApproval(applicationId, hrId);
  }

  @Get('pending')
  @ApiOperation({ summary: 'List pending approvals' })
  async getPending(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('pageSize', new DefaultValuePipe(10), ParseIntPipe) pageSize: number,
  ) {
    return this.approvalUseCase.getPendingApprovals(page, pageSize);
  }

  @Post(':id/approve')
  @HttpCode(200)
  @ApiOperation({ summary: 'Approve an approval request' })
  async approve(
    @Param('id') id: string,
    @CurrentUser('id') adminId: string,
  ) {
    await this.approvalUseCase.approve(id, adminId);
    return { message: 'Approved successfully' };
  }

  @Post(':id/reject')
  @HttpCode(200)
  @ApiOperation({ summary: 'Reject an approval request' })
  async reject(
    @Param('id') id: string,
    @CurrentUser('id') adminId: string,
  ) {
    await this.approvalUseCase.reject(id, adminId);
    return { message: 'Rejected successfully' };
  }
}

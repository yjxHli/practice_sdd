import { Module, forwardRef } from '@nestjs/common';
import { ApprovalsController } from './presentation/approvals.controller';
import { ApprovalUseCase } from './application/approval.use-case';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { PrismaApprovalRepository } from './infrastructure/prisma-approval.repository';
import { ApplicationsModule } from '../applications/applications.module';

@Module({
  imports: [forwardRef(() => ApplicationsModule)],
  controllers: [ApprovalsController],
  providers: [
    ApprovalUseCase,
    { provide: DI_TOKENS.APPROVAL_REPOSITORY, useClass: PrismaApprovalRepository },
  ],
  exports: [DI_TOKENS.APPROVAL_REPOSITORY],
})
export class ApprovalsModule {}

import { Module, forwardRef } from '@nestjs/common';
import { ApplicationsController } from './applications.controller';
import { ApplicationUseCase } from './application/application.use-case';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { PrismaApplicationRepository } from './infrastructure/prisma-application.repository';
import { PrismaTimelineRepository } from './infrastructure/prisma-timeline.repository';
import { JobsModule } from '../jobs/jobs.module';
import { CompaniesModule } from '../companies/companies.module';
import { ResumesModule } from '../resumes/resumes.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { ApprovalsModule } from '../approvals/approvals.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    forwardRef(() => JobsModule),
    forwardRef(() => CompaniesModule),
    ResumesModule,
    NotificationsModule,
    ApprovalsModule,
    UsersModule,
  ],
  controllers: [ApplicationsController],
  providers: [
    ApplicationUseCase,
    { provide: DI_TOKENS.APPLICATION_REPOSITORY, useClass: PrismaApplicationRepository },
    { provide: DI_TOKENS.TIMELINE_REPOSITORY, useClass: PrismaTimelineRepository },
    {
      provide: DI_TOKENS.COMPLETENESS_SERVICE,
      useValue: { isResumeComplete: () => true },
    },
  ],
  exports: [DI_TOKENS.APPLICATION_REPOSITORY, DI_TOKENS.TIMELINE_REPOSITORY, ApplicationUseCase],
})
export class ApplicationsModule {}

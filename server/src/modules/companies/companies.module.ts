import { Module, forwardRef } from '@nestjs/common';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { CompaniesController } from './companies.controller';
import { CompanyUseCase } from './application/company.use-case';
import { CompanyDisableService } from './domain/company-disable.service';
import { PrismaCompanyRepository } from './infrastructure/prisma-company.repository';
import { UsersModule } from '../users/users.module';
import { JobsModule } from '../jobs/jobs.module';
import { ApplicationsModule } from '../applications/applications.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  controllers: [CompaniesController],
  providers: [
    CompanyUseCase,
    CompanyDisableService,
    { provide: DI_TOKENS.COMPANY_REPOSITORY, useClass: PrismaCompanyRepository },
  ],
  imports: [UsersModule, forwardRef(() => JobsModule), forwardRef(() => ApplicationsModule), NotificationsModule],
  exports: [DI_TOKENS.COMPANY_REPOSITORY, CompanyDisableService],
})
export class CompaniesModule {}

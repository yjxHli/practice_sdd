import { Module, forwardRef } from '@nestjs/common';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { JobsController } from './jobs.controller';
import { JobUseCase } from './application/job.use-case';
import { PrismaJobRepository } from './infrastructure/prisma-job.repository';
import { CompaniesModule } from '../companies/companies.module';

@Module({
  imports: [forwardRef(() => CompaniesModule)],
  controllers: [JobsController],
  providers: [
    JobUseCase,
    { provide: DI_TOKENS.JOB_REPOSITORY, useClass: PrismaJobRepository },
  ],
  exports: [DI_TOKENS.JOB_REPOSITORY],
})
export class JobsModule {}

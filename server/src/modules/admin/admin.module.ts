import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminUseCase } from './application/admin.use-case';
import { UsersModule } from '../users/users.module';
import { CompaniesModule } from '../companies/companies.module';
import { JobsModule } from '../jobs/jobs.module';
import { ApplicationsModule } from '../applications/applications.module';

@Module({
  imports: [UsersModule, CompaniesModule, JobsModule, ApplicationsModule],
  controllers: [AdminController],
  providers: [AdminUseCase],
})
export class AdminModule {}

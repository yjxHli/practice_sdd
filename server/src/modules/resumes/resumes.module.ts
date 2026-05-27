import { Module } from '@nestjs/common';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { ResumesController } from './resumes.controller';
import { ResumeUseCase } from './application/resume.use-case';
import { PrismaResumeRepository } from './infrastructure/prisma-resume.repository';

@Module({
  controllers: [ResumesController],
  providers: [
    ResumeUseCase,
    { provide: DI_TOKENS.RESUME_REPOSITORY, useClass: PrismaResumeRepository },
  ],
  exports: [DI_TOKENS.RESUME_REPOSITORY],
})
export class ResumesModule {}

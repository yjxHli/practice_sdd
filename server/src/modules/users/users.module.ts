import { Module } from '@nestjs/common';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { PrismaUserRepository } from './infrastructure/prisma-user.repository';

@Module({
  providers: [
    { provide: DI_TOKENS.USER_REPOSITORY, useClass: PrismaUserRepository },
  ],
  exports: [DI_TOKENS.USER_REPOSITORY],
})
export class UsersModule {}

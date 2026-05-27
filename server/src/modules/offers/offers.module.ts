import { Module } from '@nestjs/common';
import { OffersController } from './presentation/offers.controller';
import { ApplicationsModule } from '@/modules/applications/applications.module';

@Module({
  imports: [ApplicationsModule],
  controllers: [OffersController],
})
export class OffersModule {}

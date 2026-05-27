import {
  Controller,
  Get,
  Param,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { ApplicationUseCase } from '@/modules/applications/application/application.use-case';

@ApiTags('Offers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/offers')
export class OffersController {
  constructor(private readonly applicationUseCase: ApplicationUseCase) {}

  @Get(':applicationId')
  @ApiOperation({ summary: 'Get offer details for an application' })
  async getOffer(
    @Param('applicationId') applicationId: string,
  ) {
    return this.applicationUseCase.getApplicationDetail(applicationId);
  }
}

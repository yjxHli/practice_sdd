import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  HttpCode,
  UseGuards,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CompanyUseCase } from './application/company.use-case';
import { CreateCompanyDto, UpdateCompanyDto } from './application/company.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../users/domain/user.types';

@ApiTags('companies')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/companies')
export class CompaniesController {
  constructor(private readonly companyUseCase: CompanyUseCase) {}

  @Post()
  @ApiOperation({ summary: 'Create a company' })
  async create(
    @Body() dto: CreateCompanyDto,
    @CurrentUser('id') operatorId: string,
  ) {
    try {
      return await this.companyUseCase.createCompany(dto);
    } catch (error) {
      if (error instanceof Error && error.message === 'Company name already exists') {
        throw new ConflictException(error.message);
      }
      throw new BadRequestException(error instanceof Error ? error.message : 'Bad request');
    }
  }

  @Get()
  @ApiOperation({ summary: 'List companies' })
  async list(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
  ) {
    try {
      return await this.companyUseCase.getCompanies(page ?? 1, pageSize ?? 10);
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : 'Bad request');
    }
  }

  @Get('mine')
  @ApiOperation({ summary: 'Get my company' })
  async getMyCompany(@CurrentUser('companyId') companyId: string) {
    try {
      return await this.companyUseCase.getMyCompany(companyId);
    } catch (error) {
      if (error instanceof Error && error.message === 'Company not found') {
        throw new NotFoundException(error.message);
      }
      throw new BadRequestException(error instanceof Error ? error.message : 'Bad request');
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get company by id' })
  async getById(@Param('id') id: string) {
    try {
      return await this.companyUseCase.getCompany(id);
    } catch (error) {
      if (error instanceof Error && error.message === 'Company not found') {
        throw new NotFoundException(error.message);
      }
      throw new BadRequestException(error instanceof Error ? error.message : 'Bad request');
    }
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update company' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateCompanyDto,
  ) {
    try {
      return await this.companyUseCase.updateCompany(id, dto);
    } catch (error) {
      if (error instanceof Error && error.message === 'Company not found') {
        throw new NotFoundException(error.message);
      }
      throw new BadRequestException(error instanceof Error ? error.message : 'Bad request');
    }
  }

  @Post(':id/disable')
  @HttpCode(200)
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Disable company (admin only)' })
  async disable(
    @Param('id') id: string,
    @CurrentUser('id') operatorId: string,
  ) {
    try {
      await this.companyUseCase.disableCompany(id, operatorId);
      return { message: 'Company disabled successfully' };
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Company is already disabled') {
          throw new ConflictException(error.message);
        }
        if (error.message === 'Company not found') {
          throw new NotFoundException(error.message);
        }
      }
      throw new BadRequestException(error instanceof Error ? error.message : 'Bad request');
    }
  }
}

import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Param,
  Query,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../users/domain/user.types';
import { AdminUseCase } from './application/admin.use-case';
import { CreateCompanyDto, UpdateCompanyDto } from '../companies/application/company.dto';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('api/v1/admin')
export class AdminController {
  constructor(private readonly adminUseCase: AdminUseCase) {}

  @Get('companies')
  @ApiOperation({ summary: 'List all companies' })
  async getCompanies(
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
    @Query('search') search?: string,
  ) {
    return this.adminUseCase.getCompanies(
      parseInt(page, 10) || 1,
      parseInt(pageSize, 10) || 10,
      search,
    );
  }

  @Post('companies')
  @ApiOperation({ summary: 'Create a new company' })
  @HttpCode(HttpStatus.CREATED)
  async createCompany(@Body() dto: CreateCompanyDto) {
    return this.adminUseCase.createCompany(dto);
  }

  @Patch('companies/:id')
  @ApiOperation({ summary: 'Update a company' })
  async updateCompany(
    @Param('id') id: string,
    @Body() dto: UpdateCompanyDto,
  ) {
    return this.adminUseCase.updateCompany(id, dto);
  }

  @Post('companies/:id/disable')
  @ApiOperation({ summary: 'Disable a company' })
  @HttpCode(HttpStatus.OK)
  async disableCompany(
    @Param('id') id: string,
    @CurrentUser('id') adminId: string,
  ) {
    await this.adminUseCase.disableCompany(id, adminId);
    return { message: 'Company disabled' };
  }

  @Get('users')
  @ApiOperation({ summary: 'List all users' })
  async getUsers(
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
    @Query('role') role?: string,
  ) {
    return this.adminUseCase.getUsers(
      parseInt(page, 10) || 1,
      parseInt(pageSize, 10) || 10,
      role,
    );
  }

  @Put('users/:id/status')
  @ApiOperation({ summary: 'Toggle user active/disabled status' })
  @HttpCode(HttpStatus.OK)
  async toggleUserStatus(
    @Param('id') id: string,
    @CurrentUser('id') adminId: string,
  ) {
    await this.adminUseCase.toggleUserStatus(id);
    return { message: 'User status toggled' };
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get admin dashboard statistics' })
  async getStats() {
    return this.adminUseCase.getStats();
  }
}

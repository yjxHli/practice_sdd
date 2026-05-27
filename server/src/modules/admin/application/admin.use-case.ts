import { Injectable, Inject } from '@nestjs/common';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { IUserRepository } from '@/modules/users/domain/user.repository.interface';
import { ICompanyRepository } from '@/modules/companies/domain/company.repository.interface';
import { CompanyDisableService } from '@/modules/companies/domain/company-disable.service';
import { IJobRepository } from '@/modules/jobs/domain/job.repository.interface';
import { IApplicationRepository } from '@/modules/applications/domain/application.repository.interface';
import { CompanyName, CompanyStatus, createCompany } from '@/modules/companies/domain/company.types';
import { UserStatus, UserRole } from '@/modules/users/domain/user.types';
import { CreateCompanyDto, UpdateCompanyDto, CompanyDTO } from '@/modules/companies/application/company.dto';
import { UserDTO } from '@/modules/users/application/user.dto';
import { AdminStatsDTO } from './admin.dto';

function toCompanyDTO(company: {
  id: string; name: CompanyName; logo: string | null; description: string | null;
  scale: string | null; industry: string | null; address: string | null;
  website: string | null; status: CompanyStatus; createdAt: Date; updatedAt: Date;
}): CompanyDTO {
  return {
    id: company.id,
    name: company.name.value,
    logo: company.logo,
    description: company.description,
    scale: company.scale,
    industry: company.industry,
    address: company.address,
    website: company.website,
    status: company.status,
    createdAt: company.createdAt,
    updatedAt: company.updatedAt,
  };
}

function toUserDTO(user: {
  id: string; phone: { value: string }; name: string | null; role: UserRole;
  status: UserStatus; companyId: string | null; createdAt: Date; updatedAt: Date;
}): UserDTO {
  return {
    id: user.id,
    phone: user.phone.value,
    name: user.name,
    role: user.role,
    status: user.status,
    companyId: user.companyId,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

@Injectable()
export class AdminUseCase {
  constructor(
    @Inject(DI_TOKENS.USER_REPOSITORY) private readonly userRepo: IUserRepository,
    @Inject(DI_TOKENS.COMPANY_REPOSITORY) private readonly companyRepo: ICompanyRepository,
    private readonly disableService: CompanyDisableService,
    @Inject(DI_TOKENS.JOB_REPOSITORY) private readonly jobRepo: IJobRepository,
    @Inject(DI_TOKENS.APPLICATION_REPOSITORY) private readonly applicationRepo: IApplicationRepository,
  ) {}

  async getCompanies(page: number, pageSize: number, search?: string): Promise<{ items: CompanyDTO[]; total: number }> {
    const result = await this.companyRepo.findAll(page, pageSize, true);
    let items = result.items.map(toCompanyDTO);
    if (search) {
      const keyword = search.toLowerCase();
      items = items.filter((c) => c.name.toLowerCase().includes(keyword));
    }
    return { items, total: items.length };
  }

  async createCompany(dto: CreateCompanyDto): Promise<CompanyDTO> {
    const existing = await this.companyRepo.findByName(dto.name);
    if (existing) throw new Error('Company name already exists');

    const company = createCompany({
      id: crypto.randomUUID(),
      name: new CompanyName(dto.name),
      logo: dto.logo,
      description: dto.description,
      scale: dto.scale,
      industry: dto.industry,
      address: dto.address,
      website: dto.website,
    });

    await this.companyRepo.save(company);
    return toCompanyDTO(company);
  }

  async updateCompany(id: string, dto: UpdateCompanyDto): Promise<CompanyDTO> {
    const company = await this.companyRepo.findById(id);
    if (!company) throw new Error('Company not found');

    const updated = createCompany({
      id: company.id,
      name: dto.name ? new CompanyName(dto.name) : company.name,
      logo: dto.logo !== undefined ? dto.logo : company.logo ?? undefined,
      description: dto.description !== undefined ? dto.description : company.description ?? undefined,
      scale: dto.scale !== undefined ? dto.scale : company.scale ?? undefined,
      industry: dto.industry !== undefined ? dto.industry : company.industry ?? undefined,
      address: dto.address !== undefined ? dto.address : company.address ?? undefined,
      website: dto.website !== undefined ? dto.website : company.website ?? undefined,
      status: company.status,
      createdAt: company.createdAt,
    });

    await this.companyRepo.save(updated);
    return toCompanyDTO(updated);
  }

  async disableCompany(id: string, adminId: string): Promise<void> {
    await this.disableService.disableCompany(id, adminId);
  }

  async getUsers(page: number, pageSize: number, role?: string): Promise<{ items: UserDTO[]; total: number }> {
    const result = await this.userRepo.findAll(page, pageSize, role);
    return {
      items: result.items.map(toUserDTO),
      total: result.total,
    };
  }

  async toggleUserStatus(userId: string): Promise<void> {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new Error('User not found');

    const newStatus = user.status === UserStatus.ACTIVE ? UserStatus.DISABLED : UserStatus.ACTIVE;
    await this.userRepo.updateStatus(userId, newStatus);
  }

  async getStats(): Promise<AdminStatsDTO> {
    const [usersResult, companiesResult, jobsResult] = await Promise.all([
      this.userRepo.findAll(1, 1),
      this.companyRepo.findAll(1, 1, true),
      this.jobRepo.findAllActive(1, 1),
    ]);

    return {
      totalUsers: usersResult.total,
      totalCompanies: companiesResult.total,
      totalJobs: jobsResult.total,
      totalApplications: 0,
      recentApplications: 0,
      todayNewUsers: 0,
      todayNewApplications: 0,
    };
  }
}

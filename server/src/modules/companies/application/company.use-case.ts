import { Injectable, Inject } from '@nestjs/common';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { ICompanyRepository } from '@/modules/companies/domain/company.repository.interface';
import { CompanyDisableService } from '@/modules/companies/domain/company-disable.service';
import { CompanyName, CompanyStatus, createCompany, canDisableCompany } from '@/modules/companies/domain/company.types';
import { CreateCompanyDto, UpdateCompanyDto, CompanyDTO } from './company.dto';

function toCompanyDTO(company: { id: string; name: CompanyName; logo: string | null; description: string | null; scale: string | null; industry: string | null; address: string | null; website: string | null; status: CompanyStatus; createdAt: Date; updatedAt: Date }): CompanyDTO {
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

@Injectable()
export class CompanyUseCase {
  constructor(
    @Inject(DI_TOKENS.COMPANY_REPOSITORY) private readonly companyRepo: ICompanyRepository,
    private readonly disableService: CompanyDisableService,
  ) {}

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

  async getCompany(id: string): Promise<CompanyDTO> {
    const company = await this.companyRepo.findById(id);
    if (!company) throw new Error('Company not found');
    return toCompanyDTO(company);
  }

  async getCompanies(page: number, pageSize: number): Promise<{ items: CompanyDTO[]; total: number }> {
    const result = await this.companyRepo.findAll(page, pageSize, false);
    return {
      items: result.items.map(toCompanyDTO),
      total: result.total,
    };
  }

  async getMyCompany(operatorId: string): Promise<CompanyDTO> {
    const company = await this.companyRepo.findById(operatorId);
    if (!company) throw new Error('Company not found');
    return toCompanyDTO(company);
  }

  async disableCompany(id: string, operatorId: string): Promise<void> {
    const company = await this.companyRepo.findById(id);
    if (!company) throw new Error('Company not found');
    if (!canDisableCompany(company)) throw new Error('Company is already disabled');

    await this.disableService.disableCompany(id, operatorId);
  }
}

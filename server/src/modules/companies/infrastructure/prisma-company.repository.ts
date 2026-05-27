import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { ICompanyRepository } from '../domain/company.repository.interface';
import { Company, CompanyName, createCompany, CompanyStatus } from '../domain/company.types';
import { Prisma } from '@prisma/client';

function toDomainCompany(row: {
  id: string;
  name: string;
  logo: string | null;
  description: string | null;
  scale: string | null;
  industry: string | null;
  address: string | null;
  website: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}): Company {
  return createCompany({
    id: row.id,
    name: new CompanyName(row.name),
    logo: row.logo ?? undefined,
    description: row.description ?? undefined,
    scale: row.scale ?? undefined,
    industry: row.industry ?? undefined,
    address: row.address ?? undefined,
    website: row.website ?? undefined,
    status: row.status as CompanyStatus,
    createdAt: row.createdAt,
  });
}

function toPrismaCompany(company: Company): {
  name: string;
  logo: string | null;
  description: string | null;
  scale: string | null;
  industry: string | null;
  address: string | null;
  website: string | null;
  status: PrismaCompanyStatus;
} {
  return {
    name: company.name.value,
    logo: company.logo,
    description: company.description,
    scale: company.scale,
    industry: company.industry,
    address: company.address,
    website: company.website,
    status: company.status as unknown as PrismaCompanyStatus,
  };
}

type PrismaCompanyStatus = 'ACTIVE' | 'DISABLED';

@Injectable()
export class PrismaCompanyRepository implements ICompanyRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Company | null> {
    const row = await this.prisma.company.findUnique({ where: { id } });
    if (!row) return null;
    return toDomainCompany(row);
  }

  async findByName(name: string): Promise<Company | null> {
    const row = await this.prisma.company.findUnique({ where: { name } });
    if (!row) return null;
    return toDomainCompany(row);
  }

  async findAll(
    page: number = 1,
    pageSize: number = 20,
    includeDisabled: boolean = false,
  ): Promise<{ items: Company[]; total: number }> {
    const where: Prisma.CompanyWhereInput = {};
    if (!includeDisabled) {
      where.status = 'ACTIVE';
    }

    const [rows, total] = await Promise.all([
      this.prisma.company.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.company.count({ where }),
    ]);

    return {
      items: rows.map(toDomainCompany),
      total,
    };
  }

  async save(company: Company): Promise<void> {
    const data = toPrismaCompany(company);
    await this.prisma.company.upsert({
      where: { id: company.id },
      create: { id: company.id, ...data },
      update: data,
    });
  }

  async updateStatus(id: string, status: Company['status']): Promise<void> {
    await this.prisma.company.update({
      where: { id },
      data: { status: status as unknown as PrismaCompanyStatus },
    });
  }
}

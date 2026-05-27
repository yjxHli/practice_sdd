import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { IUserRepository } from '../domain/user.repository.interface';
import { User, Phone, Password, createUser, UserRole, UserStatus } from '../domain/user.types';
import { Prisma } from '@prisma/client';

function toDomainUser(row: {
  id: string;
  phone: string;
  password: string;
  name: string | null;
  role: string;
  status: string;
  companyId: string | null;
  createdAt: Date;
  updatedAt: Date;
}): User {
  return createUser({
    id: row.id,
    phone: new Phone(row.phone),
    password: Password.fromHashed(row.password),
    name: row.name ?? undefined,
    role: row.role as UserRole,
    status: row.status as UserStatus,
    companyId: row.companyId ?? undefined,
    createdAt: row.createdAt,
  });
}

function toPrismaUser(user: User): {
  phone: string;
  password: string;
  name: string | null;
  role: PrismaUserRole;
  status: PrismaUserStatus;
  companyId: string | null;
} {
  return {
    phone: user.phone.value,
    password: user.password.hashedValue,
    name: user.name,
    role: user.role as unknown as PrismaUserRole,
    status: user.status as unknown as PrismaUserStatus,
    companyId: user.companyId,
  };
}

type PrismaUserRole = 'CANDIDATE' | 'HR' | 'ADMIN';
type PrismaUserStatus = 'ACTIVE' | 'DISABLED';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { id } });
    if (!row) return null;
    return toDomainUser(row);
  }

  async findByCompany(companyId: string): Promise<User[]> {
    const rows = await this.prisma.user.findMany({ where: { companyId } });
    return rows.map(toDomainUser);
  }

  async findByPhone(phone: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { phone } });
    if (!row) return null;
    return toDomainUser(row);
  }

  async save(user: User): Promise<void> {
    const data = toPrismaUser(user);
    await this.prisma.user.upsert({
      where: { id: user.id },
      create: { id: user.id, ...data },
      update: data,
    });
  }

  async updateStatus(id: string, status: User['status']): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { status: status as unknown as PrismaUserStatus },
    });
  }

  async findAll(
    page: number = 1,
    pageSize: number = 20,
    role?: string,
  ): Promise<{ items: User[]; total: number }> {
    const where: Prisma.UserWhereInput = {};
    if (role) {
      where.role = role as PrismaUserRole;
    }

    const [rows, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      items: rows.map(toDomainUser),
      total,
    };
  }
}

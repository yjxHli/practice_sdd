import { Injectable, Inject } from '@nestjs/common';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { UserRole, UserStatus } from '@/modules/users/domain/user.types';
import { IUserRepository } from '@/modules/users/domain/user.repository.interface';
import { UserDTO } from './user.dto';

@Injectable()
export class UserUseCase {
  constructor(@Inject(DI_TOKENS.USER_REPOSITORY) private readonly userRepo: IUserRepository) {}

  async getUser(userId: string): Promise<UserDTO> {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new Error('User not found');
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

  async getUsers(
    page: number,
    pageSize: number,
    role?: UserRole,
  ): Promise<{ items: UserDTO[]; total: number }> {
    const result = await this.userRepo.findAll(page, pageSize, role);
    return {
      items: result.items.map((user) => ({
        id: user.id,
        phone: user.phone.value,
        name: user.name,
        role: user.role,
        status: user.status,
        companyId: user.companyId,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      })),
      total: result.total,
    };
  }

  async enableUser(userId: string, _operatorId: string): Promise<void> {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new Error('User not found');
    if (user.status === UserStatus.ACTIVE) throw new Error('User is already active');
    await this.userRepo.updateStatus(userId, UserStatus.ACTIVE);
  }

  async disableUser(userId: string, operatorId: string): Promise<void> {
    if (userId === operatorId) throw new Error('Cannot disable your own account');
    const user = await this.userRepo.findById(userId);
    if (!user) throw new Error('User not found');
    if (user.status === UserStatus.DISABLED) throw new Error('User is already disabled');
    await this.userRepo.updateStatus(userId, UserStatus.DISABLED);
  }
}

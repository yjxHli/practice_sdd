import { Injectable, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { IUserRepository } from '../../users/domain/user.repository.interface';
import { RegisterDto, LoginDto, ChangePasswordDto, UserDTO } from './auth.dto';
import { Password, Phone, createUser, UserStatus, UserRole, User } from '../../users/domain/user.types';

function toUserDTO(user: User): UserDTO {
  return {
    id: user.id,
    phone: user.phone.value,
    name: user.name,
    role: user.role,
    status: user.status,
    companyId: user.companyId ?? null,
    createdAt: user.createdAt,
  };
}

@Injectable()
export class AuthUseCase {
  constructor(
    @Inject(DI_TOKENS.USER_REPOSITORY) private readonly userRepo: IUserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<{ user: UserDTO; token: string }> {
    const existing = await this.userRepo.findByPhone(dto.phone);
    if (existing) throw new Error('Phone already exists');

    const phone = new Phone(dto.phone);
    const password = await Password.create(dto.password);
    const user = createUser({
      id: crypto.randomUUID(),
      phone,
      password,
      name: dto.name,
      role: dto.role ?? UserRole.CANDIDATE,
      status: UserStatus.ACTIVE,
    });
    await this.userRepo.save(user);

    const token = this.jwtService.sign({
      sub: user.id,
      phone: user.phone.value,
      role: user.role,
      companyId: user.companyId ?? null,
    });
    return { user: toUserDTO(user), token };
  }

  async login(dto: LoginDto): Promise<{ user: UserDTO; token: string }> {
    const user = await this.userRepo.findByPhone(dto.phone);
    if (!user) throw new Error('Invalid credentials');

    const valid = await user.password.verify(dto.password);
    if (!valid) throw new Error('Invalid credentials');

    if (user.status === UserStatus.DISABLED) {
      throw new Error('User is disabled');
    }

    const token = this.jwtService.sign({
      sub: user.id,
      phone: user.phone.value,
      role: user.role,
      companyId: user.companyId ?? null,
    });
    return { user: toUserDTO(user), token };
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<void> {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new Error('User not found');

    const valid = await user.password.verify(dto.oldPassword);
    if (!valid) throw new Error('Invalid old password');

    user.password = await Password.create(dto.newPassword);
    await this.userRepo.save(user);
  }

  async getProfile(userId: string): Promise<UserDTO> {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new Error('User not found');
    return toUserDTO(user);
  }
}

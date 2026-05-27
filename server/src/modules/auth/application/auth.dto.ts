import { IsString, IsNotEmpty, IsOptional, IsEnum, MinLength } from 'class-validator';
import { UserRole, UserStatus } from '../../users/domain/user.types';

export class RegisterDto {
  @IsString() @IsNotEmpty()
  phone: string;

  @IsString() @IsNotEmpty() @MinLength(6)
  password: string;

  @IsEnum(UserRole)
  role: UserRole;

  @IsOptional() @IsString()
  name?: string;
}

export class LoginDto {
  @IsString() @IsNotEmpty()
  phone: string;

  @IsString() @IsNotEmpty()
  password: string;
}

export class ChangePasswordDto {
  @IsString() @IsNotEmpty()
  oldPassword: string;

  @IsString() @IsNotEmpty() @MinLength(6)
  newPassword: string;
}

export interface UserDTO {
  id: string;
  phone: string;
  name: string | null;
  role: UserRole;
  status: UserStatus;
  companyId: string | null;
  createdAt: Date;
}

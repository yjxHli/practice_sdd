import { UserRole, UserStatus } from '@/modules/users/domain/user.types';

export interface UserDTO {
  id: string;
  phone: string;
  name: string | null;
  role: UserRole;
  status: UserStatus;
  companyId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

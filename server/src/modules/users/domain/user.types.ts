export enum UserRole {
  CANDIDATE = 'CANDIDATE',
  HR = 'HR',
  ADMIN = 'ADMIN',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  DISABLED = 'DISABLED',
}

export class Phone {
  constructor(public readonly value: string) {
    if (!/^1[3-9]\d{9}$/.test(value)) throw new Error('Invalid phone number');
  }
}

export class Password {
  private constructor(public readonly hashedValue: string) {}

  static async create(raw: string): Promise<Password> {
    if (raw.length < 6 || raw.length > 32) throw new Error('Password must be 6-32 characters');
    const bcrypt = await import('bcrypt').catch(() => import('bcryptjs'));
    const hashed = await bcrypt.hash(raw, 10);
    return new Password(hashed);
  }

  static fromHashed(hashed: string): Password {
    return new Password(hashed);
  }

  async verify(raw: string): Promise<boolean> {
    const bcrypt = await import('bcrypt').catch(() => import('bcryptjs'));
    return bcrypt.compare(raw, this.hashedValue);
  }
}

export interface User {
  id: string;
  phone: Phone;
  password: Password;
  name: string | null;
  role: UserRole;
  status: UserStatus;
  companyId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export function createUser(props: {
  id: string;
  phone: Phone;
  password: Password;
  name?: string;
  role?: UserRole;
  status?: UserStatus;
  companyId?: string;
  createdAt?: Date;
}): User {
  return {
    id: props.id,
    phone: props.phone,
    password: props.password,
    name: props.name ?? null,
    role: props.role ?? UserRole.CANDIDATE,
    status: props.status ?? UserStatus.ACTIVE,
    companyId: props.companyId ?? null,
    createdAt: props.createdAt ?? new Date(),
    updatedAt: new Date(),
  };
}

export function canDisableUser(user: User): boolean {
  return user.status === UserStatus.ACTIVE;
}

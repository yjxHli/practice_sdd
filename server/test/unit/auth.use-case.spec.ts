import { describe, it, expect, beforeEach, beforeAll } from '@jest/globals';
import { JwtService } from '@nestjs/jwt';
import { AuthUseCase } from '../../src/modules/auth/application/auth.use-case';
import { RegisterDto, LoginDto, ChangePasswordDto } from '../../src/modules/auth/application/auth.dto';
import { IUserRepository } from '../../src/modules/users/domain/user.repository.interface';
import { UserRole, UserStatus, Password, createUser, Phone, User } from '../../src/modules/users/domain/user.types';

function makeUser(overrides: Partial<Omit<User, 'phone' | 'password'>> & {
  phone?: Phone;
  password?: Password;
} = {}): User {
  const user = createUser({
    id: overrides.id ?? 'user-1',
    phone: overrides.phone ?? new Phone('13800138000'),
    password: overrides.password ?? Password.fromHashed('$2b$10$fakehashedpassword'),
    role: overrides.role ?? UserRole.CANDIDATE,
    status: overrides.status ?? UserStatus.ACTIVE,
  });

  if (overrides.name !== undefined && overrides.name !== null) {
    user.name = overrides.name;
  } else if (overrides.name === undefined) {
    user.name = 'Test User';
  }
  if (overrides.companyId !== undefined && overrides.companyId !== null) {
    user.companyId = overrides.companyId;
  }
  if (overrides.createdAt !== undefined) {
    user.createdAt = overrides.createdAt;
  }

  return user;
}

function mockJwtService(): jest.Mocked<JwtService> {
  return {
    sign: jest.fn().mockReturnValue('mock-jwt-token'),
  } as any;
}

function mockRepo(): jest.Mocked<IUserRepository> {
  return {
    findById: jest.fn(),
    findByPhone: jest.fn(),
    save: jest.fn(),
    updateStatus: jest.fn(),
    findAll: jest.fn(),
  };
}

describe('AuthUseCase', () => {
  let repo: jest.Mocked<IUserRepository>;
  let jwtService: jest.Mocked<JwtService>;
  let useCase: AuthUseCase;
  let validPhone: Phone;
  let realPassword: Password;
  const plainPassword = 'securePass123';

  beforeAll(async () => {
    validPhone = new Phone('13800138000');
    realPassword = await Password.create(plainPassword);
  });

  beforeEach(() => {
    repo = mockRepo();
    jwtService = mockJwtService();
    useCase = new AuthUseCase(repo, jwtService);
  });

  describe('register', () => {
    it('should create user, hash password, and return token on success', async () => {
      repo.findByPhone.mockResolvedValue(null);
      repo.save.mockResolvedValue(undefined);

      const dto: RegisterDto = { phone: '13900139000', password: 'newUserPass1', role: UserRole.CANDIDATE, name: 'Alice' };
      const result = await useCase.register(dto);

      expect(repo.findByPhone).toHaveBeenCalledWith('13900139000');
      expect(repo.save).toHaveBeenCalledTimes(1);

      const savedUser = repo.save.mock.calls[0]?.[0] as User;
      expect(savedUser.phone.value).toBe('13900139000');
      expect(savedUser.name).toBe('Alice');
      expect(savedUser.role).toBe(UserRole.CANDIDATE);
      expect(savedUser.status).toBe(UserStatus.ACTIVE);
      expect(savedUser.password.hashedValue).not.toBe('newUserPass1');
      expect(savedUser.password.hashedValue.startsWith('$2')).toBe(true);

      expect(result.user).toBeDefined();
      expect(result.user.phone).toBe('13900139000');
      expect(result.user.name).toBe('Alice');
      expect(result.user.role).toBe(UserRole.CANDIDATE);
      expect(result.user.status).toBe(UserStatus.ACTIVE);
      expect(result.user.id).toBeDefined();
      expect(result.user.createdAt).toBeInstanceOf(Date);
      expect(result.token).toBeDefined();
      expect(typeof result.token).toBe('string');
      expect(result.token.length).toBeGreaterThan(0);
    });

    it('should throw error containing "already exists" or "已注册" when phone is duplicate', async () => {
      const existing = makeUser({ phone: new Phone('13900139000') });
      repo.findByPhone.mockResolvedValue(existing);

      const dto: RegisterDto = { phone: '13900139000', password: 'pass123456', role: UserRole.CANDIDATE };
      await expect(useCase.register(dto)).rejects.toThrow(/already exists|已注册/i);
    });
  });

  describe('login', () => {
    it('should return user info and token on correct phone+password', async () => {
      const user = makeUser({ phone: validPhone, password: realPassword });
      repo.findByPhone.mockResolvedValue(user);

      const dto: LoginDto = { phone: '13800138000', password: plainPassword };
      const result = await useCase.login(dto);

      expect(repo.findByPhone).toHaveBeenCalledWith('13800138000');
      expect(result.user).toBeDefined();
      expect(result.user.phone).toBe('13800138000');
      expect(result.user.id).toBe('user-1');
      expect(result.user.role).toBe(UserRole.CANDIDATE);
      expect(result.token).toBeDefined();
      expect(typeof result.token).toBe('string');
    });

    it('should throw error containing "invalid" or "错误" on wrong password', async () => {
      const wrongPasswordUser = makeUser({ phone: validPhone, password: realPassword });
      repo.findByPhone.mockResolvedValue(wrongPasswordUser);

      const dto: LoginDto = { phone: '13800138000', password: 'wrongPassword1' };
      await expect(useCase.login(dto)).rejects.toThrow(/invalid|错误/i);
    });

    it('should throw error containing "disabled" or "禁用" when user is disabled', async () => {
      const disabledUser = makeUser({
        phone: validPhone,
        password: realPassword,
        status: UserStatus.DISABLED,
      });
      repo.findByPhone.mockResolvedValue(disabledUser);

      const dto: LoginDto = { phone: '13800138000', password: plainPassword };
      await expect(useCase.login(dto)).rejects.toThrow(/disabled|禁用/i);
    });
  });

  describe('changePassword', () => {
    it('should update password with new one when old password is correct', async () => {
      const user = makeUser({ phone: validPhone, password: realPassword });
      repo.findById.mockResolvedValue(user);
      repo.save.mockResolvedValue(undefined);

      const dto: ChangePasswordDto = { oldPassword: plainPassword, newPassword: 'newSecure7' };
      await useCase.changePassword('user-1', dto);

      expect(repo.findById).toHaveBeenCalledWith('user-1');
      expect(repo.save).toHaveBeenCalledTimes(1);
      const savedUser = repo.save.mock.calls[0]?.[0] as User;
      expect(savedUser.password.hashedValue).not.toBe(realPassword.hashedValue);
    });

    it('should throw error when old password is wrong', async () => {
      const user = makeUser({ phone: validPhone, password: realPassword });
      repo.findById.mockResolvedValue(user);

      const dto: ChangePasswordDto = { oldPassword: 'wrongOldPass', newPassword: 'newSecure7' };
      await expect(useCase.changePassword('user-1', dto)).rejects.toThrow();
    });
  });

  describe('getProfile', () => {
    it('should return user info for given userId', async () => {
      const user = makeUser({ phone: validPhone, password: realPassword });
      repo.findById.mockResolvedValue(user);

      const result = await useCase.getProfile('user-1');

      expect(repo.findById).toHaveBeenCalledWith('user-1');
      expect(result).toBeDefined();
      expect(result.id).toBe('user-1');
      expect(result.phone).toBe('13800138000');
      expect(result.name).toBe('Test User');
      expect(result.role).toBe(UserRole.CANDIDATE);
      expect(result.status).toBe(UserStatus.ACTIVE);
      expect(result.createdAt).toBeInstanceOf(Date);
    });
  });
});

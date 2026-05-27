import { describe, it, expect, beforeAll } from '@jest/globals';
import {
  UserRole,
  UserStatus,
  Phone,
  Password,
  createUser,
  canDisableUser,
} from '../../src/modules/users/domain/user.types';

describe('Phone', () => {
  it('should create Phone with valid number 13800138000', () => {
    const phone = new Phone('13800138000');
    expect(phone.value).toBe('13800138000');
  });

  it('should throw Error when phone is too short (12345)', () => {
    expect(() => new Phone('12345')).toThrow('Invalid phone number');
  });

  it('should throw Error when phone starts with 0 (08812345678)', () => {
    expect(() => new Phone('08812345678')).toThrow('Invalid phone number');
  });

  it('should throw Error when phone contains letters (abc)', () => {
    expect(() => new Phone('abc' as any)).toThrow('Invalid phone number');
  });

  it('should throw Error for invalid format with wrong prefix', () => {
    expect(() => new Phone('11012345678')).toThrow('Invalid phone number');
  });

  it('should throw Error for phone with fewer than 11 digits', () => {
    expect(() => new Phone('1380013800')).toThrow('Invalid phone number');
  });

  it('should throw Error for phone with more than 11 digits', () => {
    expect(() => new Phone('138001380001')).toThrow('Invalid phone number');
  });
});

describe('Password', () => {
  it('should throw Error when creating with short raw string (< 6 chars)', async () => {
    await expect(Password.create('12345')).rejects.toThrow('Password must be 6-32 characters');
  });

  it('should throw Error when creating with raw string longer than 32 chars', async () => {
    await expect(Password.create('a'.repeat(33))).rejects.toThrow('Password must be 6-32 characters');
  });

  it('should create Password with valid raw string and store hashed value', async () => {
    const password = await Password.create('validPassword123');
    expect(password.hashedValue).toBeDefined();
    expect(password.hashedValue).not.toBe('validPassword123');
    expect(password.hashedValue.startsWith('$2')).toBe(true);
  });

  it('should create Password from already hashed value', () => {
    const hashed = '$2b$10$hashedvalueexample';
    const password = Password.fromHashed(hashed);
    expect(password.hashedValue).toBe(hashed);
  });

  it('should verify correct password returns true', async () => {
    const password = await Password.create('mySecret123');
    const result = await password.verify('mySecret123');
    expect(result).toBe(true);
  });

  it('should verify wrong password returns false', async () => {
    const password = await Password.create('mySecret123');
    const result = await password.verify('wrongPassword');
    expect(result).toBe(false);
  });
});

describe('createUser', () => {
  let validPhone: Phone;
  let validPassword: Password;

  beforeAll(async () => {
    validPhone = new Phone('13800138000');
    validPassword = await Password.create('securePassword1');
  });

  it('should create user with defaults: role=CANDIDATE, status=ACTIVE', () => {
    const user = createUser({
      id: 'user-1',
      phone: validPhone,
      password: validPassword,
    });

    expect(user.id).toBe('user-1');
    expect(user.phone).toBe(validPhone);
    expect(user.password).toBe(validPassword);
    expect(user.role).toBe(UserRole.CANDIDATE);
    expect(user.status).toBe(UserStatus.ACTIVE);
    expect(user.name).toBeNull();
    expect(user.companyId).toBeNull();
    expect(user.createdAt).toBeInstanceOf(Date);
    expect(user.updatedAt).toBeInstanceOf(Date);
  });

  it('should create user with explicit name', () => {
    const user = createUser({
      id: 'user-2',
      phone: validPhone,
      password: validPassword,
      name: 'Alice',
    });

    expect(user.name).toBe('Alice');
  });

  it('should create user with explicit role=HR', () => {
    const user = createUser({
      id: 'user-3',
      phone: validPhone,
      password: validPassword,
      role: UserRole.HR,
    });

    expect(user.role).toBe(UserRole.HR);
  });

  it('should create user with explicit role=ADMIN', () => {
    const user = createUser({
      id: 'user-4',
      phone: validPhone,
      password: validPassword,
      role: UserRole.ADMIN,
    });

    expect(user.role).toBe(UserRole.ADMIN);
  });

  it('should create user with explicit status=DISABLED', () => {
    const user = createUser({
      id: 'user-5',
      phone: validPhone,
      password: validPassword,
      status: UserStatus.DISABLED,
    });

    expect(user.status).toBe(UserStatus.DISABLED);
  });

  it('should create user with explicit companyId', () => {
    const user = createUser({
      id: 'user-6',
      phone: validPhone,
      password: validPassword,
      companyId: 'company-1',
    });

    expect(user.companyId).toBe('company-1');
  });

  it('should create user with explicit createdAt date', () => {
    const date = new Date('2025-01-01');
    const user = createUser({
      id: 'user-7',
      phone: validPhone,
      password: validPassword,
      createdAt: date,
    });

    expect(user.createdAt).toBe(date);
  });
});

describe('canDisableUser', () => {
  let phone: Phone;
  let password: Password;

  beforeAll(async () => {
    phone = new Phone('13800138000');
    password = await Password.create('securePassword1');
  });

  it('should return true when user status is ACTIVE', () => {
    const user = createUser({
      id: 'user-active',
      phone,
      password,
      status: UserStatus.ACTIVE,
    });

    expect(canDisableUser(user)).toBe(true);
  });

  it('should return false when user status is DISABLED', () => {
    const user = createUser({
      id: 'user-disabled',
      phone,
      password,
      status: UserStatus.DISABLED,
    });

    expect(canDisableUser(user)).toBe(false);
  });
});

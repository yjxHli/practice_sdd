import { describe, it, expect, beforeEach } from '@jest/globals';
import { UserRole, UserStatus, Phone, Password, createUser } from '../../src/modules/users/domain/user.types';
import { IUserRepository } from '../../src/modules/users/domain/user.repository.interface';
import { UserUseCase } from '../../src/modules/users/application/user.use-case';

function makeUser(overrides: {
  id?: string;
  phone?: Phone;
  password?: Password;
  name?: string;
  role?: UserRole;
  status?: UserStatus;
  companyId?: string;
  createdAt?: Date;
} = {}) {
  return createUser({
    id: overrides.id ?? 'user-1',
    phone: overrides.phone ?? new Phone('13800138000'),
    password: overrides.password ?? Password.fromHashed('$2b$10$hashed'),
    name: overrides.name,
    role: overrides.role,
    status: overrides.status,
    companyId: overrides.companyId,
    createdAt: overrides.createdAt,
  });
}

class MockUserRepository implements IUserRepository {
  private users: Map<string, ReturnType<typeof createUser>> = new Map();

  add(user: ReturnType<typeof createUser>) {
    this.users.set(user.id, user);
  }

  async findById(id: string) {
    return this.users.get(id) ?? null;
  }

  async findByPhone(_phone: string) {
    return null;
  }

  async save(_user: ReturnType<typeof createUser>) {
    return;
  }

  async updateStatus(id: string, status: UserStatus) {
    const user = this.users.get(id);
    if (!user) throw new Error('User not found');
    const updated = { ...user, status, updatedAt: new Date() };
    this.users.set(id, updated);
  }

  async findAll(page = 1, pageSize = 10, role?: string) {
    let items = Array.from(this.users.values());
    if (role) {
      items = items.filter((u) => u.role === role);
    }
    const start = (page - 1) * pageSize;
    return { items: items.slice(start, start + pageSize), total: items.length };
  }
}

function toDTO(user: ReturnType<typeof createUser>) {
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

describe('UserUseCase', () => {
  let repo: MockUserRepository;
  let useCase: UserUseCase;

  beforeEach(() => {
    repo = new MockUserRepository();
    useCase = new UserUseCase(repo);
  });

  describe('getUser', () => {
    it('should return user DTO when user exists', async () => {
      const user = makeUser({ id: 'u1', name: 'Alice' });
      repo.add(user);

      const result = await useCase.getUser('u1');

      expect(result).toEqual(toDTO(user));
    });

    it('should throw when user does not exist', async () => {
      await expect(useCase.getUser('non-existent')).rejects.toThrow('User not found');
    });
  });

  describe('getUsers', () => {
    it('should return paginated user list', async () => {
      repo.add(makeUser({ id: 'u1', name: 'Alice', role: UserRole.CANDIDATE }));
      repo.add(makeUser({ id: 'u2', name: 'Bob', role: UserRole.HR }));

      const result = await useCase.getUsers(1, 10);

      expect(result.items).toHaveLength(2);
      expect(result.total).toBe(2);
    });

    it('should support role filter', async () => {
      repo.add(makeUser({ id: 'u1', name: 'Alice', role: UserRole.CANDIDATE }));
      repo.add(makeUser({ id: 'u2', name: 'Bob', role: UserRole.HR }));

      const result = await useCase.getUsers(1, 10, UserRole.HR);

      expect(result.items).toHaveLength(1);
      expect(result.items[0].role).toBe(UserRole.HR);
    });

    it('should support pagination with page and pageSize', async () => {
      repo.add(makeUser({ id: 'u1' }));
      repo.add(makeUser({ id: 'u2' }));
      repo.add(makeUser({ id: 'u3' }));

      const page1 = await useCase.getUsers(1, 2);
      expect(page1.items).toHaveLength(2);
      expect(page1.total).toBe(3);

      const page2 = await useCase.getUsers(2, 2);
      expect(page2.items).toHaveLength(1);
      expect(page2.total).toBe(3);
    });
  });

  describe('enableUser', () => {
    it('should set status to ACTIVE when user is DISABLED', async () => {
      const user = makeUser({ id: 'u1', status: UserStatus.DISABLED });
      repo.add(user);

      await useCase.enableUser('u1', 'admin-1');

      const updated = await repo.findById('u1');
      expect(updated!.status).toBe(UserStatus.ACTIVE);
    });

    it('should throw when user is already ACTIVE', async () => {
      const user = makeUser({ id: 'u1', status: UserStatus.ACTIVE });
      repo.add(user);

      await expect(useCase.enableUser('u1', 'admin-1')).rejects.toThrow('User is already active');
    });

    it('should throw when user does not exist', async () => {
      await expect(useCase.enableUser('non-existent', 'admin-1')).rejects.toThrow('User not found');
    });
  });

  describe('disableUser', () => {
    it('should set status to DISABLED when user is ACTIVE', async () => {
      const user = makeUser({ id: 'u1', status: UserStatus.ACTIVE });
      repo.add(user);

      await useCase.disableUser('u1', 'admin-1');

      const updated = await repo.findById('u1');
      expect(updated!.status).toBe(UserStatus.DISABLED);
    });

    it('should throw when user is already DISABLED', async () => {
      const user = makeUser({ id: 'u1', status: UserStatus.DISABLED });
      repo.add(user);

      await expect(useCase.disableUser('u1', 'admin-1')).rejects.toThrow('User is already disabled');
    });

    it('should throw when user does not exist', async () => {
      await expect(useCase.disableUser('non-existent', 'admin-1')).rejects.toThrow('User not found');
    });

    it('should throw when user tries to disable themselves', async () => {
      const user = makeUser({ id: 'u1', status: UserStatus.ACTIVE });
      repo.add(user);

      await expect(useCase.disableUser('u1', 'u1')).rejects.toThrow('Cannot disable your own account');
    });
  });
});

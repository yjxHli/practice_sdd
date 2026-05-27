import { describe, it, expect, beforeEach } from '@jest/globals';
import { AdminUseCase } from '@/modules/admin/application/admin.use-case';
import { UserRole, UserStatus } from '@/modules/users/domain/user.types';
import { CompanyStatus, CompanyName, createCompany } from '@/modules/companies/domain/company.types';

function makeCompany(overrides: { id?: string; name?: string; status?: CompanyStatus } = {}) {
  return createCompany({
    id: overrides.id ?? 'c1',
    name: new CompanyName(overrides.name ?? '测试企业'),
    status: overrides.status,
  });
}

function makeUser(overrides: { id?: string; role?: UserRole; status?: UserStatus } = {}) {
  return {
    id: overrides.id ?? 'u1',
    phone: { value: '13800138000' },
    password: { hashedValue: 'hash' },
    name: 'Test User',
    role: overrides.role ?? UserRole.CANDIDATE,
    status: overrides.status ?? UserStatus.ACTIVE,
    companyId: null,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };
}

describe('AdminUseCase', () => {
  let useCase: AdminUseCase;
  const mockUserRepo = {
    findById: jest.fn(),
    findByPhone: jest.fn(),
    save: jest.fn(),
    updateStatus: jest.fn(),
    findAll: jest.fn(),
  };
  const mockCompanyRepo = {
    findById: jest.fn(),
    findByName: jest.fn(),
    findAll: jest.fn(),
    save: jest.fn(),
    updateStatus: jest.fn(),
  };
  const mockDisableService = {
    disableCompany: jest.fn(),
  };
  const mockJobRepo = {
    findAllActive: jest.fn(),
  };
  const mockApplicationRepo = {
    findByCompany: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new AdminUseCase(
      mockUserRepo as any,
      mockCompanyRepo as any,
      mockDisableService as any,
      mockJobRepo as any,
      mockApplicationRepo as any,
    );
  });

  describe('getCompanies', () => {
    it('should return paginated list including disabled by default', async () => {
      const active = makeCompany({ id: 'c1', name: 'Active Co', status: CompanyStatus.ACTIVE });
      const disabled = makeCompany({ id: 'c2', name: 'Disabled Co', status: CompanyStatus.DISABLED });
      mockCompanyRepo.findAll.mockResolvedValue({ items: [active, disabled], total: 2 });

      const result = await useCase.getCompanies(1, 10);

      expect(mockCompanyRepo.findAll).toHaveBeenCalledWith(1, 10, true);
      expect(result.items).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.items[0].name).toBe('Active Co');
      expect(result.items[1].status).toBe('DISABLED');
    });

    it('should filter by search name', async () => {
      const c1 = makeCompany({ id: 'c1', name: '阿里' });
      const c2 = makeCompany({ id: 'c2', name: '腾讯' });
      mockCompanyRepo.findAll.mockResolvedValue({ items: [c1, c2], total: 2 });

      const result = await useCase.getCompanies(1, 10, '阿里');

      expect(result.items).toHaveLength(1);
      expect(result.items[0].name).toBe('阿里');
    });

    it('should return empty list when no companies exist', async () => {
      mockCompanyRepo.findAll.mockResolvedValue({ items: [], total: 0 });

      const result = await useCase.getCompanies(1, 10);

      expect(result.items).toHaveLength(0);
      expect(result.total).toBe(0);
    });
  });

  describe('createCompany', () => {
    it('should create and save a company', async () => {
      mockCompanyRepo.findByName.mockResolvedValue(null);
      mockCompanyRepo.save.mockResolvedValue(undefined);

      const result = await useCase.createCompany({ name: '新企业' });

      expect(mockCompanyRepo.findByName).toHaveBeenCalledWith('新企业');
      expect(mockCompanyRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          name: expect.objectContaining({ value: '新企业' }),
          status: CompanyStatus.ACTIVE,
        }),
      );
      expect(result.name).toBe('新企业');
      expect(result.status).toBe('ACTIVE');
    });

    it('should throw when company name already exists', async () => {
      const existing = makeCompany({ id: 'existing', name: '重复企业' });
      mockCompanyRepo.findByName.mockResolvedValue(existing);

      await expect(useCase.createCompany({ name: '重复企业' })).rejects.toThrow('already exists');
    });
  });

  describe('updateCompany', () => {
    it('should update company fields', async () => {
      const company = makeCompany({ id: 'c1', name: '旧名字' });
      mockCompanyRepo.findById.mockResolvedValue(company);
      mockCompanyRepo.save.mockResolvedValue(undefined);

      const result = await useCase.updateCompany('c1', { name: '新名字', logo: 'new-logo.png' });

      expect(mockCompanyRepo.findById).toHaveBeenCalledWith('c1');
      expect(mockCompanyRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'c1',
          name: expect.objectContaining({ value: '新名字' }),
          logo: 'new-logo.png',
        }),
      );
      expect(result.name).toBe('新名字');
      expect(result.logo).toBe('new-logo.png');
    });

    it('should throw if company not found', async () => {
      mockCompanyRepo.findById.mockResolvedValue(null);

      await expect(useCase.updateCompany('nonexistent', { name: 'x' })).rejects.toThrow('not found');
    });
  });

  describe('disableCompany', () => {
    it('should delegate to CompanyDisableService', async () => {
      mockDisableService.disableCompany.mockResolvedValue(undefined);

      await useCase.disableCompany('c1', 'admin1');

      expect(mockDisableService.disableCompany).toHaveBeenCalledWith('c1', 'admin1');
    });

    it('should throw if company not found', async () => {
      mockDisableService.disableCompany.mockRejectedValue(new Error('Company not found'));

      await expect(useCase.disableCompany('nonexistent', 'admin1')).rejects.toThrow('Company not found');
    });
  });

  describe('getUsers', () => {
    it('should return paginated user list', async () => {
      const u1 = makeUser({ id: 'u1', role: UserRole.CANDIDATE });
      const u2 = makeUser({ id: 'u2', role: UserRole.HR });
      mockUserRepo.findAll.mockResolvedValue({ items: [u1, u2], total: 2 });

      const result = await useCase.getUsers(1, 10);

      expect(mockUserRepo.findAll).toHaveBeenCalledWith(1, 10, undefined);
      expect(result.items).toHaveLength(2);
      expect(result.total).toBe(2);
    });

    it('should support role filter', async () => {
      const u = makeUser({ id: 'u2', role: UserRole.HR });
      mockUserRepo.findAll.mockResolvedValue({ items: [u], total: 1 });

      const result = await useCase.getUsers(1, 10, UserRole.HR);

      expect(mockUserRepo.findAll).toHaveBeenCalledWith(1, 10, UserRole.HR);
      expect(result.items).toHaveLength(1);
      expect(result.items[0].role).toBe(UserRole.HR);
    });
  });

  describe('toggleUserStatus', () => {
    it('should toggle from ACTIVE to DISABLED', async () => {
      const user = makeUser({ id: 'u1', status: UserStatus.ACTIVE });
      mockUserRepo.findById.mockResolvedValue(user);
      mockUserRepo.updateStatus.mockResolvedValue(undefined);

      await useCase.toggleUserStatus('u1');

      expect(mockUserRepo.updateStatus).toHaveBeenCalledWith('u1', UserStatus.DISABLED);
    });

    it('should toggle from DISABLED to ACTIVE', async () => {
      const user = makeUser({ id: 'u1', status: UserStatus.DISABLED });
      mockUserRepo.findById.mockResolvedValue(user);
      mockUserRepo.updateStatus.mockResolvedValue(undefined);

      await useCase.toggleUserStatus('u1');

      expect(mockUserRepo.updateStatus).toHaveBeenCalledWith('u1', UserStatus.ACTIVE);
    });

    it('should throw if user not found', async () => {
      mockUserRepo.findById.mockResolvedValue(null);

      await expect(useCase.toggleUserStatus('nonexistent')).rejects.toThrow('User not found');
    });
  });

  describe('getStats', () => {
    it('should return dashboard statistics', async () => {
      mockUserRepo.findAll.mockResolvedValue({ items: [], total: 100 });
      mockCompanyRepo.findAll.mockResolvedValue({ items: [], total: 20 });
      mockJobRepo.findAllActive.mockResolvedValue({ items: [], total: 50 });

      const result = await useCase.getStats();

      expect(result).toEqual({
        totalUsers: 100,
        totalCompanies: 20,
        totalJobs: 50,
        totalApplications: 0,
        recentApplications: 0,
        todayNewUsers: 0,
        todayNewApplications: 0,
      });
    });

    it('should return zeroes when no data exists', async () => {
      mockUserRepo.findAll.mockResolvedValue({ items: [], total: 0 });
      mockCompanyRepo.findAll.mockResolvedValue({ items: [], total: 0 });
      mockJobRepo.findAllActive.mockResolvedValue({ items: [], total: 0 });

      const result = await useCase.getStats();

      expect(result.totalUsers).toBe(0);
      expect(result.totalCompanies).toBe(0);
      expect(result.totalJobs).toBe(0);
    });
  });
});

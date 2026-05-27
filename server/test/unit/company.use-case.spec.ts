import { CompanyUseCase } from '@/modules/companies/application/company.use-case';
import { CompanyDisableService } from '@/modules/companies/domain/company-disable.service';
import { CompanyStatus, CompanyName, createCompany } from '@/modules/companies/domain/company.types';

describe('CompanyUseCase', () => {
  let useCase: CompanyUseCase;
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

  const companyName = new CompanyName('测试企业');

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new CompanyUseCase(mockCompanyRepo as any, mockDisableService as any);
  });

  describe('createCompany', () => {
    it('should create and save a company', async () => {
      mockCompanyRepo.findByName.mockResolvedValue(null);
      mockCompanyRepo.save.mockResolvedValue(undefined);

      const result = await useCase.createCompany({ name: '测试企业' });

      expect(mockCompanyRepo.findByName).toHaveBeenCalledWith('测试企业');
      expect(mockCompanyRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          name: expect.objectContaining({ value: '测试企业' }),
          status: CompanyStatus.ACTIVE,
        }),
      );
      expect(result.name).toBe('测试企业');
      expect(result.status).toBe('ACTIVE');
    });

    it('should throw "already exists" if company name is duplicate', async () => {
      const existing = createCompany({ id: 'existing', name: companyName });
      mockCompanyRepo.findByName.mockResolvedValue(existing);

      await expect(useCase.createCompany({ name: '测试企业' })).rejects.toThrow('already exists');
    });

    it('should create company with all optional fields', async () => {
      mockCompanyRepo.findByName.mockResolvedValue(null);
      mockCompanyRepo.save.mockResolvedValue(undefined);

      const result = await useCase.createCompany({
        name: '测试企业',
        logo: 'logo.png',
        description: 'desc',
        scale: '50_TO_200',
        industry: 'IT',
        address: '北京',
        website: 'https://example.com',
      });

      expect(result.logo).toBe('logo.png');
      expect(result.description).toBe('desc');
      expect(result.scale).toBe('50_TO_200');
      expect(result.industry).toBe('IT');
      expect(result.address).toBe('北京');
      expect(result.website).toBe('https://example.com');
    });
  });

  describe('updateCompany', () => {
    it('should update company fields', async () => {
      const company = createCompany({ id: 'c1', name: companyName });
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

    it('should keep existing fields when not provided in dto', async () => {
      const company = createCompany({ id: 'c1', name: companyName, industry: 'IT', address: '北京' });
      mockCompanyRepo.findById.mockResolvedValue(company);
      mockCompanyRepo.save.mockResolvedValue(undefined);

      const result = await useCase.updateCompany('c1', { name: '新名字' });

      expect(result.industry).toBe('IT');
      expect(result.address).toBe('北京');
    });
  });

  describe('getCompany', () => {
    it('should return company dto', async () => {
      const company = createCompany({ id: 'c1', name: companyName });
      mockCompanyRepo.findById.mockResolvedValue(company);

      const result = await useCase.getCompany('c1');

      expect(result.id).toBe('c1');
      expect(result.name).toBe('测试企业');
    });

    it('should throw if company not found', async () => {
      mockCompanyRepo.findById.mockResolvedValue(null);

      await expect(useCase.getCompany('nonexistent')).rejects.toThrow('not found');
    });
  });

  describe('getCompanies', () => {
    it('should return paginated list (only ACTIVE by default)', async () => {
      const company = createCompany({ id: 'c1', name: companyName, status: CompanyStatus.ACTIVE });
      mockCompanyRepo.findAll.mockResolvedValue({ items: [company], total: 1 });

      const result = await useCase.getCompanies(1, 10);

      expect(mockCompanyRepo.findAll).toHaveBeenCalledWith(1, 10, false);
      expect(result.items).toHaveLength(1);
      expect(result.items[0].name).toBe('测试企业');
      expect(result.total).toBe(1);
    });

    it('should return empty list when no companies exist', async () => {
      mockCompanyRepo.findAll.mockResolvedValue({ items: [], total: 0 });

      const result = await useCase.getCompanies(1, 10);

      expect(result.items).toHaveLength(0);
      expect(result.total).toBe(0);
    });
  });

  describe('getMyCompany', () => {
    it('should return HR\'s own company', async () => {
      const company = createCompany({ id: 'c1', name: companyName });
      mockCompanyRepo.findById.mockResolvedValue(company);

      const result = await useCase.getMyCompany('c1');

      expect(mockCompanyRepo.findById).toHaveBeenCalledWith('c1');
      expect(result.name).toBe('测试企业');
    });

    it('should throw if company not found', async () => {
      mockCompanyRepo.findById.mockResolvedValue(null);

      await expect(useCase.getMyCompany('nonexistent')).rejects.toThrow('not found');
    });
  });

  describe('disableCompany', () => {
    it('should delegate to CompanyDisableService', async () => {
      const company = createCompany({ id: 'c1', name: companyName, status: CompanyStatus.ACTIVE });
      mockCompanyRepo.findById.mockResolvedValue(company);
      mockDisableService.disableCompany.mockResolvedValue(undefined);

      await useCase.disableCompany('c1', 'admin1');

      expect(mockDisableService.disableCompany).toHaveBeenCalledWith('c1', 'admin1');
    });

    it('should throw if company not found', async () => {
      mockCompanyRepo.findById.mockResolvedValue(null);

      await expect(useCase.disableCompany('nonexistent', 'admin1')).rejects.toThrow('not found');
    });

    it('should throw if company is already disabled', async () => {
      const company = createCompany({ id: 'c1', name: companyName, status: CompanyStatus.DISABLED });
      mockCompanyRepo.findById.mockResolvedValue(company);

      await expect(useCase.disableCompany('c1', 'admin1')).rejects.toThrow('already disabled');
    });
  });
});

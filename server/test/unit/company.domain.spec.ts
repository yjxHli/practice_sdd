import { CompanyName, Scale, CompanyStatus, createCompany, canDisableCompany, Company } from '@/modules/companies/domain/company.types';

describe('CompanyName', () => {
  it('should create with valid name', () => {
    const name = new CompanyName('阿里巴巴');
    expect(name.value).toBe('阿里巴巴');
  });

  it('should reject empty name', () => {
    expect(() => new CompanyName('')).toThrow('Company name cannot be empty');
    expect(() => new CompanyName('   ')).toThrow('Company name cannot be empty');
  });

  it('should reject name longer than 100 chars', () => {
    expect(() => new CompanyName('a'.repeat(101))).toThrow('Company name too long (max 100)');
  });

  it('should accept name of exactly 100 chars', () => {
    const name = new CompanyName('a'.repeat(100));
    expect(name.value).toHaveLength(100);
  });
});

describe('Scale', () => {
  it('should accept valid scale values', () => {
    const validScales = ['LESS_THAN_15', '15_TO_50', '50_TO_200', '200_TO_500', '500_TO_1000', 'MORE_THAN_1000'];
    for (const s of validScales) {
      expect(new Scale(s).value).toBe(s);
    }
  });

  it('should reject invalid scale', () => {
    expect(() => new Scale('INVALID')).toThrow('Invalid scale: INVALID');
  });
});

describe('createCompany', () => {
  const validName = new CompanyName('测试企业');

  it('should create company with defaults (ACTIVE, nulls)', () => {
    const company = createCompany({ id: '1', name: validName });
    expect(company.status).toBe(CompanyStatus.ACTIVE);
    expect(company.logo).toBeNull();
    expect(company.description).toBeNull();
    expect(company.scale).toBeNull();
    expect(company.industry).toBeNull();
    expect(company.address).toBeNull();
    expect(company.website).toBeNull();
    expect(company.createdAt).toBeInstanceOf(Date);
  });

  it('should preserve explicit values', () => {
    const date = new Date('2024-01-01');
    const company = createCompany({
      id: '2',
      name: validName,
      logo: 'logo.png',
      description: 'desc',
      scale: '50_TO_200',
      industry: 'IT',
      address: '北京',
      website: 'https://example.com',
      status: CompanyStatus.DISABLED,
      createdAt: date,
    });
    expect(company.name.value).toBe('测试企业');
    expect(company.logo).toBe('logo.png');
    expect(company.description).toBe('desc');
    expect(company.scale).toBe('50_TO_200');
    expect(company.industry).toBe('IT');
    expect(company.address).toBe('北京');
    expect(company.website).toBe('https://example.com');
    expect(company.status).toBe(CompanyStatus.DISABLED);
    expect(company.createdAt).toBe(date);
  });
});

describe('canDisableCompany', () => {
  const name = new CompanyName('test');

  it('should return true when ACTIVE', () => {
    const c = createCompany({ id: '1', name, status: CompanyStatus.ACTIVE });
    expect(canDisableCompany(c)).toBe(true);
  });

  it('should return false when DISABLED', () => {
    const c = createCompany({ id: '2', name, status: CompanyStatus.DISABLED });
    expect(canDisableCompany(c)).toBe(false);
  });
});

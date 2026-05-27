import { CompanyDisableService } from '@/modules/companies/domain/company-disable.service';
import { CompanyStatus, createCompany, CompanyName } from '@/modules/companies/domain/company.types';
import { JobStatus, createJob, SalaryRange, JobType } from '@/modules/jobs/domain/job.types';
import { ApplicationStatus, createApplication } from '@/modules/applications/domain/application.types';
import { NotificationType, createNotification } from '@/modules/notifications/domain/notification.types';

describe('CompanyDisableService', () => {
  let service: CompanyDisableService;
  const mockCompanyRepo = { findById: jest.fn(), save: jest.fn(), updateStatus: jest.fn() };
  const mockJobRepo = { findByCompany: jest.fn(), deactivateByCompany: jest.fn() };
  const mockAppRepo = { findByCompany: jest.fn(), bulkSoftDeleteByCompany: jest.fn() };
  const mockNotifRepo = { save: jest.fn() };
  const mockUserRepo = { findById: jest.fn(), findAll: jest.fn() };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new CompanyDisableService(
      mockCompanyRepo as any,
      mockJobRepo as any,
      mockAppRepo as any,
      mockNotifRepo as any,
      mockUserRepo as any,
    );
  });

  const companyName = new CompanyName('TestCorp');

  it('should disable company, deactivate jobs, soft-delete applications, and notify HRs', async () => {
    const company = createCompany({ id: 'c1', name: companyName, status: CompanyStatus.ACTIVE });
    const job1 = createJob({ id: 'j1', companyId: 'c1', title: 'FE', type: JobType.FULL_TIME, salary: new SalaryRange(10, 20), description: 'dev', headcount: 1 });
    const app1 = createApplication({ id: 'a1', candidateId: 'u1', jobId: 'j1', companyId: 'c1', resumeId: 'r1' });
    const hrUser = { id: 'hr1', name: 'HR Alice', companyId: 'c1' };

    mockCompanyRepo.findById.mockResolvedValue(company);
    mockJobRepo.findByCompany.mockResolvedValue([job1]);
    mockAppRepo.findByCompany.mockResolvedValue({ items: [app1], total: 1 });
    mockUserRepo.findById.mockResolvedValue(hrUser);
    mockUserRepo.findAll.mockResolvedValue({ items: [hrUser], total: 1 });

    await service.disableCompany('c1', 'admin1');

    expect(mockCompanyRepo.updateStatus).toHaveBeenCalledWith('c1', CompanyStatus.DISABLED);
    expect(mockJobRepo.deactivateByCompany).toHaveBeenCalledWith('c1');
    expect(mockAppRepo.bulkSoftDeleteByCompany).toHaveBeenCalledWith('c1');
    expect(mockNotifRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({ type: NotificationType.COMPANY_DISABLED, receiverId: 'hr1' }),
    );
  });

  it('should throw if company not found', async () => {
    mockCompanyRepo.findById.mockResolvedValue(null);
    await expect(service.disableCompany('nonexistent', 'admin1')).rejects.toThrow('Company not found');
  });

  it('should throw if company is already disabled', async () => {
    const company = createCompany({ id: 'c1', name: companyName, status: CompanyStatus.DISABLED });
    mockCompanyRepo.findById.mockResolvedValue(company);
    await expect(service.disableCompany('c1', 'admin1')).rejects.toThrow('Company is already disabled');
  });

  it('should handle company with no HR users gracefully', async () => {
    const company = createCompany({ id: 'c1', name: companyName, status: CompanyStatus.ACTIVE });
    mockCompanyRepo.findById.mockResolvedValue(company);
    mockJobRepo.findByCompany.mockResolvedValue([]);
    mockAppRepo.findByCompany.mockResolvedValue({ items: [], total: 0 });
    mockUserRepo.findAll.mockResolvedValue({ items: [], total: 0 });

    await service.disableCompany('c1', 'admin1');

    expect(mockCompanyRepo.updateStatus).toHaveBeenCalledWith('c1', CompanyStatus.DISABLED);
    expect(mockNotifRepo.save).not.toHaveBeenCalled();
  });
});

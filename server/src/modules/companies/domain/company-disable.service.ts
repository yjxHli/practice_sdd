import { Injectable, Inject } from '@nestjs/common';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { ICompanyRepository } from './company.repository.interface';
import { CompanyStatus } from './company.types';
import { IJobRepository } from '@/modules/jobs/domain/job.repository.interface';
import { IApplicationRepository } from '@/modules/applications/domain/application.repository.interface';
import { INotificationRepository } from '@/modules/notifications/domain/notification.repository.interface';
import { IUserRepository } from '@/modules/users/domain/user.repository.interface';
import { NotificationType, createNotification } from '@/modules/notifications/domain/notification.types';
import { UserRole } from '@/modules/users/domain/user.types';

@Injectable()
export class CompanyDisableService {
  constructor(
    @Inject(DI_TOKENS.COMPANY_REPOSITORY) private readonly companyRepo: ICompanyRepository,
    @Inject(DI_TOKENS.JOB_REPOSITORY) private readonly jobRepo: IJobRepository,
    @Inject(DI_TOKENS.APPLICATION_REPOSITORY) private readonly applicationRepo: IApplicationRepository,
    @Inject(DI_TOKENS.NOTIFICATION_REPOSITORY) private readonly notificationRepo: INotificationRepository,
    @Inject(DI_TOKENS.USER_REPOSITORY) private readonly userRepo: IUserRepository,
  ) {}

  async disableCompany(companyId: string, operatorId: string): Promise<void> {
    const company = await this.companyRepo.findById(companyId);
    if (!company) throw new Error('Company not found');
    if (company.status === CompanyStatus.DISABLED) throw new Error('Company is already disabled');

    // Deactivate all jobs
    await this.jobRepo.deactivateByCompany(companyId);

    // Soft-delete all applications
    await this.applicationRepo.bulkSoftDeleteByCompany(companyId);

    // Disable company
    await this.companyRepo.updateStatus(companyId, CompanyStatus.DISABLED);

    // Notify all HRs of this company
    const hrUsers = await this.userRepo.findAll(1, 100, UserRole.HR);
    const companyHRs = hrUsers.items.filter(u => u.companyId === companyId);

    for (const hr of companyHRs) {
      const notification = createNotification({
        id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
        receiverId: hr.id,
        type: NotificationType.COMPANY_DISABLED,
        title: '企业已被禁用',
        content: `您的企业 "${company.name.value}" 已被管理员禁用。所有职位已下架，投递记录已隐藏。`,
        relatedId: companyId,
      });
      await this.notificationRepo.save(notification);
    }
  }
}

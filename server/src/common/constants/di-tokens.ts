/** Dependency Injection tokens for repository interfaces */
export const DI_TOKENS = {
  USER_REPOSITORY: 'IUserRepository',
  COMPANY_REPOSITORY: 'ICompanyRepository',
  JOB_REPOSITORY: 'IJobRepository',
  RESUME_REPOSITORY: 'IResumeRepository',
  APPLICATION_REPOSITORY: 'IApplicationRepository',
  TIMELINE_REPOSITORY: 'ITimelineRepository',
  APPROVAL_REPOSITORY: 'IInterviewApprovalRepository',
  NOTIFICATION_REPOSITORY: 'INotificationRepository',
  COMPLETENESS_SERVICE: 'IResumeCompletenessService',
} as const;

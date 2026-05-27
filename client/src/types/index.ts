export enum UserRole { CANDIDATE = 'CANDIDATE', HR = 'HR', ADMIN = 'ADMIN' }
export enum UserStatus { ACTIVE = 'ACTIVE', DISABLED = 'DISABLED' }
export enum CompanyStatus { ACTIVE = 'ACTIVE', DISABLED = 'DISABLED' }
export enum JobType { FULL_TIME = 'FULL_TIME', PART_TIME = 'PART_TIME', INTERNSHIP = 'INTERNSHIP' }
export enum JobStatus { ACTIVE = 'ACTIVE', INACTIVE = 'INACTIVE' }
export enum ApplicationStatus {
  APPLIED = 'APPLIED', VIEWED = 'VIEWED', INTERVIEW_INVITED = 'INTERVIEW_INVITED',
  INTERVIEW_PASSED = 'INTERVIEW_PASSED', OFFER_SENT = 'OFFER_SENT',
  OFFER_ACCEPTED = 'OFFER_ACCEPTED', OFFER_DECLINED = 'OFFER_DECLINED',
  NOT_SUITABLE = 'NOT_SUITABLE', WITHDRAWN = 'WITHDRAWN',
}
export enum ApprovalStatus { PENDING = 'PENDING', APPROVED = 'APPROVED', REJECTED = 'REJECTED' }

export interface User { id: string; phone: string; name?: string; role: UserRole; status: UserStatus; companyId?: string; createdAt: string; }
export interface Company { id: string; name: string; logo?: string; description: string; scale?: string; industry?: string; address: string; website?: string; status: CompanyStatus; createdAt: string; }
export interface Job { id: string; companyId: string; title: string; department: string; location: string; type: JobType; salaryMin: number; salaryMax: number; description: string; requirements: string; headcount: number; status: JobStatus; deadline?: string; publishedAt: string; createdAt: string; }
export interface Resume { id: string; userId: string; isDefault: boolean; name: string; basicInfo: Record<string,any>; jobIntention?: Record<string,any>; educations: Record<string,any>[]; workExperiences?: Record<string,any>[]; projects?: Record<string,any>[]; skills: string[]; attachment?: string; completeness: number; createdAt: string; }
export interface Application { id: string; candidateId: string; jobId: string; companyId: string; resumeId: string; status: ApplicationStatus; isDeleted: boolean; interviewTime?: string; interviewLocation?: string; interviewer?: string; interviewNotes?: string; offerSalary?: number; offerOnboardDate?: string; offerBenefits?: string; notSuitableReason?: string; timeline?: ApplicationTimeline[]; createdAt: string; }
export interface ApplicationTimeline { id: string; applicationId: string; fromStatus?: ApplicationStatus; toStatus: ApplicationStatus; operatorId?: string; remark?: string; createdAt: string; }
export interface InterviewApproval { id: string; applicationId: string; approverId: string; status: ApprovalStatus; comment?: string; createdAt: string; }
export enum NotificationType { APPLICATION_SUBMITTED='APPLICATION_SUBMITTED', RESUME_VIEWED='RESUME_VIEWED', INTERVIEW_INVITED='INTERVIEW_INVITED', INTERVIEW_RESPONDED='INTERVIEW_RESPONDED', APPROVAL_RESULT='APPROVAL_RESULT', MARKED_NOT_SUITABLE='MARKED_NOT_SUITABLE', OFFER_SENT='OFFER_SENT', OFFER_RESPONDED='OFFER_RESPONDED', COMPANY_DISABLED='COMPANY_DISABLED' }
export interface Notification { id: string; receiverId: string; type: NotificationType; title: string; content: string; isRead: boolean; relatedId?: string; createdAt: string; }
export interface ApiResponse<T> { code: number; data: T; message: string; }
export interface PaginatedResponse<T> { items: T[]; total: number; page: number; pageSize: number; }

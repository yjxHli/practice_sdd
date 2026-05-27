export enum ApplicationStatus {
  APPLIED = 'APPLIED',
  VIEWED = 'VIEWED',
  INTERVIEW_INVITED = 'INTERVIEW_INVITED',
  INTERVIEW_PASSED = 'INTERVIEW_PASSED',
  OFFER_SENT = 'OFFER_SENT',
  OFFER_ACCEPTED = 'OFFER_ACCEPTED',
  OFFER_DECLINED = 'OFFER_DECLINED',
  NOT_SUITABLE = 'NOT_SUITABLE',
  WITHDRAWN = 'WITHDRAWN',
}

export interface InterviewInfo {
  time: Date | null;
  location: string | null;
  interviewer: string | null;
  notes: string | null;
}

export interface OfferInfo {
  salary: number | null;
  onboardDate: Date | null;
  benefits: string | null;
  sentAt: Date | null;
  responseAt: Date | null;
}

export interface Application {
  id: string;
  candidateId: string;
  jobId: string;
  companyId: string;
  resumeId: string;
  status: ApplicationStatus;
  isDeleted: boolean;
  interview: InterviewInfo;
  offer: OfferInfo;
  notSuitableReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export function createApplication(props: {
  id: string;
  candidateId: string;
  jobId: string;
  companyId: string;
  resumeId: string;
  status?: ApplicationStatus;
  createdAt?: Date;
}): Application {
  return {
    id: props.id,
    candidateId: props.candidateId,
    jobId: props.jobId,
    companyId: props.companyId,
    resumeId: props.resumeId,
    status: props.status ?? ApplicationStatus.APPLIED,
    isDeleted: false,
    interview: { time: null, location: null, interviewer: null, notes: null },
    offer: { salary: null, onboardDate: null, benefits: null, sentAt: null, responseAt: null },
    notSuitableReason: null,
    createdAt: props.createdAt ?? new Date(),
    updatedAt: new Date(),
  };
}

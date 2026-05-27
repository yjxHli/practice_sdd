import { ApplicationStatus } from './application.types';

const TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  [ApplicationStatus.APPLIED]: [ApplicationStatus.VIEWED, ApplicationStatus.NOT_SUITABLE, ApplicationStatus.WITHDRAWN],
  [ApplicationStatus.VIEWED]: [ApplicationStatus.INTERVIEW_INVITED, ApplicationStatus.NOT_SUITABLE],
  [ApplicationStatus.INTERVIEW_INVITED]: [ApplicationStatus.INTERVIEW_PASSED, ApplicationStatus.NOT_SUITABLE],
  [ApplicationStatus.INTERVIEW_PASSED]: [ApplicationStatus.OFFER_SENT, ApplicationStatus.NOT_SUITABLE],
  [ApplicationStatus.OFFER_SENT]: [ApplicationStatus.OFFER_ACCEPTED, ApplicationStatus.OFFER_DECLINED],
  [ApplicationStatus.OFFER_ACCEPTED]: [],
  [ApplicationStatus.OFFER_DECLINED]: [],
  [ApplicationStatus.NOT_SUITABLE]: [],
  [ApplicationStatus.WITHDRAWN]: [],
};

export function canTransition(from: ApplicationStatus, to: ApplicationStatus): boolean {
  return TRANSITIONS[from]?.includes(to) ?? false;
}

export function transition(from: ApplicationStatus, to: ApplicationStatus): ApplicationStatus {
  if (!canTransition(from, to)) {
    throw new Error(`Invalid status transition: ${from} -> ${to}`);
  }
  return to;
}

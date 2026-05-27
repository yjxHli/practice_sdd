import { ApplicationStatus } from './application.types';

export interface ApplicationTimelineEntry {
  id: string;
  applicationId: string;
  fromStatus: ApplicationStatus | null;
  toStatus: ApplicationStatus;
  operatorId: string | null;
  remark: string | null;
  createdAt: Date;
}

export function createTimelineEntry(props: {
  id: string;
  applicationId: string;
  toStatus: ApplicationStatus;
  fromStatus?: ApplicationStatus | null;
  operatorId?: string;
  remark?: string;
  createdAt?: Date;
}): ApplicationTimelineEntry {
  return {
    id: props.id,
    applicationId: props.applicationId,
    fromStatus: props.fromStatus ?? null,
    toStatus: props.toStatus,
    operatorId: props.operatorId ?? null,
    remark: props.remark ?? null,
    createdAt: props.createdAt ?? new Date(),
  };
}

export enum NotificationType {
  APPLICATION_SUBMITTED = 'APPLICATION_SUBMITTED',
  RESUME_VIEWED = 'RESUME_VIEWED',
  INTERVIEW_INVITED = 'INTERVIEW_INVITED',
  INTERVIEW_RESPONDED = 'INTERVIEW_RESPONDED',
  APPROVAL_RESULT = 'APPROVAL_RESULT',
  MARKED_NOT_SUITABLE = 'MARKED_NOT_SUITABLE',
  OFFER_SENT = 'OFFER_SENT',
  OFFER_RESPONDED = 'OFFER_RESPONDED',
  COMPANY_DISABLED = 'COMPANY_DISABLED',
}

export interface Notification {
  id: string;
  receiverId: string;
  type: NotificationType;
  title: string;
  content: string;
  isRead: boolean;
  relatedId: string | null;
  createdAt: Date;
}

export function createNotification(props: {
  id: string;
  receiverId: string;
  type: NotificationType;
  title: string;
  content: string;
  isRead?: boolean;
  relatedId?: string | null;
  createdAt?: Date;
}): Notification {
  return {
    id: props.id,
    receiverId: props.receiverId,
    type: props.type,
    title: props.title,
    content: props.content,
    isRead: props.isRead ?? false,
    relatedId: props.relatedId ?? null,
    createdAt: props.createdAt ?? new Date(),
  };
}

export function markAsRead(notification: Notification): Notification {
  return { ...notification, isRead: true };
}

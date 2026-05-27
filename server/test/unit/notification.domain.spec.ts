import {
  NotificationType,
  createNotification,
  markAsRead,
} from '../../src/modules/notifications/domain/notification.types';

describe('NotificationType enum', () => {
  const expectedTypes = [
    'APPLICATION_SUBMITTED',
    'RESUME_VIEWED',
    'INTERVIEW_INVITED',
    'INTERVIEW_RESPONDED',
    'APPROVAL_RESULT',
    'MARKED_NOT_SUITABLE',
    'OFFER_SENT',
    'OFFER_RESPONDED',
    'COMPANY_DISABLED',
  ];

  it('should have exactly 9 notification types', () => {
    const allTypes = Object.values(NotificationType);
    expect(allTypes).toHaveLength(9);
  });

  expectedTypes.forEach((type) => {
    it(`should contain ${type}`, () => {
      expect(Object.values(NotificationType)).toContain(type);
      expect(NotificationType[type as keyof typeof NotificationType]).toBe(type);
    });
  });
});

describe('createNotification', () => {
  const baseProps = {
    id: 'notif-1',
    receiverId: 'user-1',
    type: NotificationType.APPLICATION_SUBMITTED,
    title: 'New Application',
    content: 'You have received a new application.',
  };

  it('should set all required fields from props', () => {
    const notification = createNotification(baseProps);

    expect(notification.id).toBe('notif-1');
    expect(notification.receiverId).toBe('user-1');
    expect(notification.type).toBe(NotificationType.APPLICATION_SUBMITTED);
    expect(notification.title).toBe('New Application');
    expect(notification.content).toBe('You have received a new application.');
  });

  it('should default isRead to false', () => {
    const notification = createNotification(baseProps);
    expect(notification.isRead).toBe(false);
  });

  it('should default relatedId to null', () => {
    const notification = createNotification(baseProps);
    expect(notification.relatedId).toBeNull();
  });

  it('should default createdAt to a Date instance', () => {
    const notification = createNotification(baseProps);
    expect(notification.createdAt).toBeInstanceOf(Date);
  });

  it('should default createdAt to current time when not provided', () => {
    const before = new Date();
    const notification = createNotification(baseProps);
    const after = new Date();

    expect(notification.createdAt.getTime()).toBeGreaterThanOrEqual(before.getTime());
    expect(notification.createdAt.getTime()).toBeLessThanOrEqual(after.getTime());
  });

  it('should preserve explicit isRead = true', () => {
    const notification = createNotification({ ...baseProps, isRead: true });
    expect(notification.isRead).toBe(true);
  });

  it('should preserve explicit isRead = false', () => {
    const notification = createNotification({ ...baseProps, isRead: false });
    expect(notification.isRead).toBe(false);
  });

  it('should preserve explicit relatedId', () => {
    const notification = createNotification({ ...baseProps, relatedId: 'app-123' });
    expect(notification.relatedId).toBe('app-123');
  });

  it('should preserve explicit relatedId as null when provided', () => {
    const notification = createNotification({ ...baseProps, relatedId: null });
    expect(notification.relatedId).toBeNull();
  });

  it('should preserve explicit createdAt date', () => {
    const date = new Date('2025-06-01T10:00:00.000Z');
    const notification = createNotification({ ...baseProps, createdAt: date });
    expect(notification.createdAt).toBe(date);
  });

  it('should create notification with RESUME_VIEWED type', () => {
    const notification = createNotification({
      ...baseProps,
      id: 'notif-2',
      type: NotificationType.RESUME_VIEWED,
      title: 'Resume Viewed',
      content: 'Your resume was viewed.',
    });

    expect(notification.type).toBe(NotificationType.RESUME_VIEWED);
    expect(notification.title).toBe('Resume Viewed');
  });

  it('should create notification with INTERVIEW_INVITED type', () => {
    const notification = createNotification({
      ...baseProps,
      id: 'notif-3',
      type: NotificationType.INTERVIEW_INVITED,
      title: 'Interview Invitation',
      content: 'You have been invited to an interview.',
    });

    expect(notification.type).toBe(NotificationType.INTERVIEW_INVITED);
  });

  it('should create notification with all provided fields', () => {
    const date = new Date('2025-07-15T08:30:00.000Z');
    const notification = createNotification({
      id: 'notif-complete',
      receiverId: 'user-complete',
      type: NotificationType.OFFER_SENT,
      title: 'Offer Letter',
      content: 'Your offer letter has been sent.',
      isRead: true,
      relatedId: 'offer-456',
      createdAt: date,
    });

    expect(notification.id).toBe('notif-complete');
    expect(notification.receiverId).toBe('user-complete');
    expect(notification.type).toBe(NotificationType.OFFER_SENT);
    expect(notification.title).toBe('Offer Letter');
    expect(notification.content).toBe('Your offer letter has been sent.');
    expect(notification.isRead).toBe(true);
    expect(notification.relatedId).toBe('offer-456');
    expect(notification.createdAt).toBe(date);
  });
});

describe('markAsRead', () => {
  const notification = createNotification({
    id: 'notif-unread',
    receiverId: 'user-1',
    type: NotificationType.APPLICATION_SUBMITTED,
    title: 'Test',
    content: 'Test content',
    isRead: false,
  });

  it('should return a new notification with isRead = true', () => {
    const result = markAsRead(notification);
    expect(result.isRead).toBe(true);
  });

  it('should not modify the original notification', () => {
    const original = createNotification({
      id: 'notif-original',
      receiverId: 'user-1',
      type: NotificationType.APPLICATION_SUBMITTED,
      title: 'Test',
      content: 'Test content',
      isRead: false,
    });

    markAsRead(original);
    expect(original.isRead).toBe(false);
  });

  it('should preserve all other fields when marking as read', () => {
    const result = markAsRead(notification);

    expect(result.id).toBe(notification.id);
    expect(result.receiverId).toBe(notification.receiverId);
    expect(result.type).toBe(notification.type);
    expect(result.title).toBe(notification.title);
    expect(result.content).toBe(notification.content);
    expect(result.relatedId).toBe(notification.relatedId);
    expect(result.createdAt).toBe(notification.createdAt);
  });

  it('should keep isRead as true if already read', () => {
    const alreadyRead = createNotification({
      id: 'notif-read',
      receiverId: 'user-1',
      type: NotificationType.APPLICATION_SUBMITTED,
      title: 'Test',
      content: 'Test content',
      isRead: true,
    });

    const result = markAsRead(alreadyRead);
    expect(result.isRead).toBe(true);
  });

  it('should return a different object reference', () => {
    const result = markAsRead(notification);
    expect(result).not.toBe(notification);
  });
});

describe('Notification type coverage', () => {
  it('should support APPLICATION_SUBMITTED with related application id', () => {
    const notification = createNotification({
      id: 'notif-app',
      receiverId: 'hr-1',
      type: NotificationType.APPLICATION_SUBMITTED,
      title: 'Application Submitted',
      content: 'A candidate submitted an application.',
      relatedId: 'app-999',
    });

    expect(notification.relatedId).toBe('app-999');
  });

  it('should support RESUME_VIEWED notification', () => {
    const notification = createNotification({
      id: 'notif-view',
      receiverId: 'candidate-1',
      type: NotificationType.RESUME_VIEWED,
      title: 'Resume Viewed',
      content: 'An employer viewed your resume.',
    });

    expect(notification.type).toBe(NotificationType.RESUME_VIEWED);
    expect(notification.isRead).toBe(false);
  });

  it('should support INTERVIEW_RESPONDED notification', () => {
    const notification = createNotification({
      id: 'notif-respond',
      receiverId: 'hr-1',
      type: NotificationType.INTERVIEW_RESPONDED,
      title: 'Interview Response',
      content: 'The candidate responded to the interview invitation.',
      relatedId: 'interview-1',
    });

    expect(notification.type).toBe(NotificationType.INTERVIEW_RESPONDED);
    expect(notification.relatedId).toBe('interview-1');
  });

  it('should support APPROVAL_RESULT notification', () => {
    const notification = createNotification({
      id: 'notif-approval',
      receiverId: 'hr-1',
      type: NotificationType.APPROVAL_RESULT,
      title: 'Approval Result',
      content: 'Your application has been approved.',
      relatedId: 'approval-1',
    });

    expect(notification.type).toBe(NotificationType.APPROVAL_RESULT);
    expect(notification.relatedId).toBe('approval-1');
  });

  it('should support MARKED_NOT_SUITABLE notification', () => {
    const notification = createNotification({
      id: 'notif-unsuitable',
      receiverId: 'candidate-1',
      type: NotificationType.MARKED_NOT_SUITABLE,
      title: 'Not Suitable',
      content: 'You have been marked as not suitable for this position.',
    });

    expect(notification.type).toBe(NotificationType.MARKED_NOT_SUITABLE);
    expect(notification.isRead).toBe(false);
  });

  it('should support OFFER_SENT notification', () => {
    const notification = createNotification({
      id: 'notif-offer-sent',
      receiverId: 'candidate-1',
      type: NotificationType.OFFER_SENT,
      title: 'Offer Sent',
      content: 'An offer has been sent to you.',
      relatedId: 'offer-1',
    });

    expect(notification.type).toBe(NotificationType.OFFER_SENT);
    expect(notification.relatedId).toBe('offer-1');
  });

  it('should support OFFER_RESPONDED notification', () => {
    const notification = createNotification({
      id: 'notif-offer-resp',
      receiverId: 'hr-1',
      type: NotificationType.OFFER_RESPONDED,
      title: 'Offer Response',
      content: 'The candidate responded to the offer.',
      relatedId: 'offer-1',
    });

    expect(notification.type).toBe(NotificationType.OFFER_RESPONDED);
    expect(notification.relatedId).toBe('offer-1');
  });

  it('should support COMPANY_DISABLED notification', () => {
    const notification = createNotification({
      id: 'notif-company',
      receiverId: 'hr-1',
      type: NotificationType.COMPANY_DISABLED,
      title: 'Company Disabled',
      content: 'Your company account has been disabled.',
      relatedId: 'company-1',
    });

    expect(notification.type).toBe(NotificationType.COMPANY_DISABLED);
    expect(notification.relatedId).toBe('company-1');
  });
});

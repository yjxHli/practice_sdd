import {
  ApprovalStatus,
  createApproval,
  canApprove,
  canReject,
  hasActiveApproval,
} from '@/modules/approvals/domain/approval.types';

describe('createApproval', () => {
  it('should create approval with default status PENDING', () => {
    const approval = createApproval({
      id: 'approval-1',
      applicationId: 'app-1',
      approverId: 'user-1',
    });

    expect(approval.id).toBe('approval-1');
    expect(approval.applicationId).toBe('app-1');
    expect(approval.approverId).toBe('user-1');
    expect(approval.status).toBe(ApprovalStatus.PENDING);
    expect(approval.comment).toBeNull();
    expect(approval.createdAt).toBeInstanceOf(Date);
    expect(approval.updatedAt).toBeInstanceOf(Date);
  });

  it('should create approval with explicit status APPROVED and preserve it', () => {
    const approval = createApproval({
      id: 'approval-2',
      applicationId: 'app-2',
      approverId: 'user-2',
      status: ApprovalStatus.APPROVED,
    });

    expect(approval.status).toBe(ApprovalStatus.APPROVED);
  });

  it('should create approval with explicit status REJECTED and preserve it', () => {
    const approval = createApproval({
      id: 'approval-3',
      applicationId: 'app-3',
      approverId: 'user-3',
      status: ApprovalStatus.REJECTED,
    });

    expect(approval.status).toBe(ApprovalStatus.REJECTED);
  });

  it('should create approval with explicit comment', () => {
    const approval = createApproval({
      id: 'approval-4',
      applicationId: 'app-4',
      approverId: 'user-4',
      comment: 'Looks good to me',
    });

    expect(approval.comment).toBe('Looks good to me');
  });

  it('should create approval with explicit createdAt date', () => {
    const date = new Date('2025-06-01');
    const approval = createApproval({
      id: 'approval-5',
      applicationId: 'app-5',
      approverId: 'user-5',
      createdAt: date,
    });

    expect(approval.createdAt).toBe(date);
  });
});

describe('canApprove', () => {
  it('should return true when approval status is PENDING', () => {
    const approval = createApproval({
      id: 'approval-1',
      applicationId: 'app-1',
      approverId: 'user-1',
      status: ApprovalStatus.PENDING,
    });

    expect(canApprove(approval)).toBe(true);
  });

  it('should return false when approval status is APPROVED', () => {
    const approval = createApproval({
      id: 'approval-2',
      applicationId: 'app-2',
      approverId: 'user-2',
      status: ApprovalStatus.APPROVED,
    });

    expect(canApprove(approval)).toBe(false);
  });

  it('should return false when approval status is REJECTED', () => {
    const approval = createApproval({
      id: 'approval-3',
      applicationId: 'app-3',
      approverId: 'user-3',
      status: ApprovalStatus.REJECTED,
    });

    expect(canApprove(approval)).toBe(false);
  });
});

describe('canReject', () => {
  it('should return true when approval status is PENDING', () => {
    const approval = createApproval({
      id: 'approval-1',
      applicationId: 'app-1',
      approverId: 'user-1',
      status: ApprovalStatus.PENDING,
    });

    expect(canReject(approval)).toBe(true);
  });

  it('should return false when approval status is REJECTED', () => {
    const approval = createApproval({
      id: 'approval-2',
      applicationId: 'app-2',
      approverId: 'user-2',
      status: ApprovalStatus.REJECTED,
    });

    expect(canReject(approval)).toBe(false);
  });

  it('should return false when approval status is APPROVED', () => {
    const approval = createApproval({
      id: 'approval-3',
      applicationId: 'app-3',
      approverId: 'user-3',
      status: ApprovalStatus.APPROVED,
    });

    expect(canReject(approval)).toBe(false);
  });
});

describe('hasActiveApproval', () => {
  it('should return true when there is at least one PENDING approval for the application', () => {
    const approvals = [
      createApproval({ id: 'a-1', applicationId: 'app-1', approverId: 'user-1', status: ApprovalStatus.APPROVED }),
      createApproval({ id: 'a-2', applicationId: 'app-1', approverId: 'user-2', status: ApprovalStatus.PENDING }),
    ];

    expect(hasActiveApproval(approvals)).toBe(true);
  });

  it('should return false when all approvals are non-PENDING', () => {
    const approvals = [
      createApproval({ id: 'a-1', applicationId: 'app-1', approverId: 'user-1', status: ApprovalStatus.APPROVED }),
      createApproval({ id: 'a-2', applicationId: 'app-1', approverId: 'user-2', status: ApprovalStatus.REJECTED }),
    ];

    expect(hasActiveApproval(approvals)).toBe(false);
  });

  it('should return false when the approvals array is empty', () => {
    expect(hasActiveApproval([])).toBe(false);
  });

  it('should return true when the only approval is PENDING', () => {
    const approvals = [
      createApproval({ id: 'a-1', applicationId: 'app-1', approverId: 'user-1', status: ApprovalStatus.PENDING }),
    ];

    expect(hasActiveApproval(approvals)).toBe(true);
  });
});

import { ApplicationStatus } from '../../src/modules/applications/domain/application.types';
import { createTimelineEntry } from '../../src/modules/applications/domain/timeline.types';

describe('createTimelineEntry', () => {
  it('should preserve all provided fields', () => {
    const createdAt = new Date('2025-06-01');
    const entry = createTimelineEntry({
      id: 'tl-1',
      applicationId: 'app-1',
      toStatus: ApplicationStatus.VIEWED,
      fromStatus: ApplicationStatus.APPLIED,
      operatorId: 'op-1',
      remark: 'Resume reviewed',
      createdAt,
    });

    expect(entry.id).toBe('tl-1');
    expect(entry.applicationId).toBe('app-1');
    expect(entry.toStatus).toBe(ApplicationStatus.VIEWED);
    expect(entry.fromStatus).toBe(ApplicationStatus.APPLIED);
    expect(entry.operatorId).toBe('op-1');
    expect(entry.remark).toBe('Resume reviewed');
    expect(entry.createdAt).toEqual(createdAt);
  });

  it('should default optional fields to null when only required fields provided', () => {
    const entry = createTimelineEntry({
      id: 'tl-2',
      applicationId: 'app-2',
      toStatus: ApplicationStatus.APPLIED,
    });

    expect(entry.fromStatus).toBeNull();
    expect(entry.operatorId).toBeNull();
    expect(entry.remark).toBeNull();
  });

  it('should allow fromStatus to be null (initial creation)', () => {
    const entry = createTimelineEntry({
      id: 'tl-3',
      applicationId: 'app-3',
      toStatus: ApplicationStatus.APPLIED,
      fromStatus: null,
    });

    expect(entry.fromStatus).toBeNull();
  });

  it('should set createdAt to current date when not provided', () => {
    const before = Date.now();
    const entry = createTimelineEntry({
      id: 'tl-4',
      applicationId: 'app-4',
      toStatus: ApplicationStatus.APPLIED,
    });
    const after = Date.now();

    expect(entry.createdAt.getTime()).toBeGreaterThanOrEqual(before);
    expect(entry.createdAt.getTime()).toBeLessThanOrEqual(after);
  });

  it('should preserve explicitly set null fromStatus', () => {
    const entry = createTimelineEntry({
      id: 'tl-5',
      applicationId: 'app-5',
      toStatus: ApplicationStatus.VIEWED,
      fromStatus: null,
    });

    expect(entry.fromStatus).toBeNull();
  });
});

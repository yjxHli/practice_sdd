import { ApplicationStatus, createApplication } from '../../src/modules/applications/domain/application.types';

describe('createApplication', () => {
  const baseProps = {
    id: 'app-1',
    candidateId: 'cand-1',
    jobId: 'job-1',
    companyId: 'comp-1',
    resumeId: 'res-1',
  };

  it('should create an application with default status APPLIED', () => {
    const app = createApplication(baseProps);
    expect(app.status).toBe(ApplicationStatus.APPLIED);
  });

  it('should set isDeleted to false by default', () => {
    const app = createApplication(baseProps);
    expect(app.isDeleted).toBe(false);
  });

  it('should initialise interview with all null fields', () => {
    const app = createApplication(baseProps);
    expect(app.interview).toEqual({ time: null, location: null, interviewer: null, notes: null });
  });

  it('should initialise offer with all null fields', () => {
    const app = createApplication(baseProps);
    expect(app.offer).toEqual({ salary: null, onboardDate: null, benefits: null, sentAt: null, responseAt: null });
  });

  it('should set notSuitableReason to null by default', () => {
    const app = createApplication(baseProps);
    expect(app.notSuitableReason).toBeNull();
  });

  it('should preserve provided id, candidateId, jobId, companyId, resumeId', () => {
    const app = createApplication(baseProps);
    expect(app.id).toBe('app-1');
    expect(app.candidateId).toBe('cand-1');
    expect(app.jobId).toBe('job-1');
    expect(app.companyId).toBe('comp-1');
    expect(app.resumeId).toBe('res-1');
  });

  it('should preserve explicitly provided status', () => {
    const app = createApplication({ ...baseProps, status: ApplicationStatus.VIEWED });
    expect(app.status).toBe(ApplicationStatus.VIEWED);
  });

  it('should preserve explicitly provided createdAt', () => {
    const date = new Date('2025-01-01');
    const app = createApplication({ ...baseProps, createdAt: date });
    expect(app.createdAt).toEqual(date);
  });

  it('should set updatedAt to current date', () => {
    const before = Date.now();
    const app = createApplication(baseProps);
    const after = Date.now();
    expect(app.updatedAt.getTime()).toBeGreaterThanOrEqual(before);
    expect(app.updatedAt.getTime()).toBeLessThanOrEqual(after);
  });
});

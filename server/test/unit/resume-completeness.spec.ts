import { calculateCompleteness, isResumeComplete } from '../../src/modules/resumes/domain/resume-completeness.service';
import { createResume } from '../../src/modules/resumes/domain/resume.types';

describe('calculateCompleteness', () => {
  describe('empty resume (only basicInfo.name)', () => {
    it('should return 14% (1/7)', () => {
      const resume = createResume({
        id: 'resume-1',
        userId: 'user-1',
        name: 'Minimal',
        basicInfo: { name: 'John' },
      });

      expect(calculateCompleteness(resume)).toBe(14);
    });

    it('should not count basicInfo without a name', () => {
      const resume = createResume({
        id: 'resume-2',
        userId: 'user-2',
        name: 'No Name',
        basicInfo: { name: '' },
      });

      expect(calculateCompleteness(resume)).toBe(0);
    });
  });

  describe('fully complete resume', () => {
    it('should return 100% when all 7 fields are populated', () => {
      const resume = createResume({
        id: 'resume-3',
        userId: 'user-3',
        name: 'Complete',
        basicInfo: { name: 'Alice' },
        educations: [{ school: 'MIT', degree: 'BACHELOR', major: 'CS', startDate: '2015-09-01' }],
        skills: ['TypeScript'],
        workExperiences: [{ company: 'Tech Corp', title: 'Developer', startDate: '2020-01-01' }],
        projects: [{ name: 'Project X', role: 'Lead', startDate: '2022-01-01' }],
        jobIntention: { industry: 'Tech', city: 'Shanghai' },
        attachment: 'https://example.com/resume.pdf',
      });

      expect(calculateCompleteness(resume)).toBe(100);
    });
  });

  describe('partially complete resume', () => {
    it('should return 57% (4/7) when missing workExperiences, projects, attachment', () => {
      const resume = createResume({
        id: 'resume-4',
        userId: 'user-4',
        name: 'Partial',
        basicInfo: { name: 'Bob' },
        educations: [{ school: 'MIT', degree: 'BACHELOR', major: 'CS', startDate: '2015-09-01' }],
        skills: ['TypeScript'],
        jobIntention: { industry: 'Tech' },
      });

      expect(calculateCompleteness(resume)).toBe(57);
    });

    it('should return 43% (3/7) with name, education, and skills only', () => {
      const resume = createResume({
        id: 'resume-5',
        userId: 'user-5',
        name: 'Basic',
        basicInfo: { name: 'Charlie' },
        educations: [{ school: 'Stanford', degree: 'MASTER', major: 'Math', startDate: '2018-09-01' }],
        skills: ['Python'],
      });

      expect(calculateCompleteness(resume)).toBe(43);
    });

    it('should return 29% (2/7) with name and education only', () => {
      const resume = createResume({
        id: 'resume-6',
        userId: 'user-6',
        name: 'Sparse',
        basicInfo: { name: 'David' },
        educations: [{ school: 'UC Berkeley', degree: 'PHD', major: 'Physics', startDate: '2015-01-01' }],
      });

      expect(calculateCompleteness(resume)).toBe(29);
    });
  });

  describe('edge cases', () => {
    it('should count education only when array is non-empty', () => {
      const resume = createResume({
        id: 'resume-7',
        userId: 'user-7',
        name: 'Educated',
        basicInfo: { name: 'Eve' },
        educations: [],
      });
      expect(calculateCompleteness(resume)).toBe(14);
    });

    it('should count skills only when array is non-empty', () => {
      const resume = createResume({
        id: 'resume-8',
        userId: 'user-8',
        name: 'Skilled',
        basicInfo: { name: 'Frank' },
        skills: [],
      });
      expect(calculateCompleteness(resume)).toBe(14);
    });

    it('should count jobIntention when present regardless of content', () => {
      const resume = createResume({
        id: 'resume-9',
        userId: 'user-9',
        name: 'Intentional',
        basicInfo: { name: 'Grace' },
        jobIntention: {},
      });
      expect(calculateCompleteness(resume)).toBe(29);
    });

    it('should count attachment when truthy', () => {
      const resume = createResume({
        id: 'resume-10',
        userId: 'user-10',
        name: 'Attached',
        basicInfo: { name: 'Hank' },
        attachment: 'file.pdf',
      });
      expect(calculateCompleteness(resume)).toBe(29);
    });

    it('should not count attachment when not provided', () => {
      const resume = createResume({
        id: 'resume-11',
        userId: 'user-11',
        name: 'Unattached',
        basicInfo: { name: 'Ivy' },
      });
      expect(calculateCompleteness(resume)).toBe(14);
    });

    it('should result in 0% when name is empty and nothing else provided', () => {
      const resume = createResume({
        id: 'resume-12',
        userId: 'user-12',
        name: 'Zero',
        basicInfo: { name: '' },
      });
      expect(calculateCompleteness(resume)).toBe(0);
    });
  });
});

describe('isResumeComplete', () => {
  it('should return true when completeness is 100%', () => {
    const resume = createResume({
      id: 'resume-13',
      userId: 'user-13',
      name: 'Full',
      basicInfo: { name: 'John' },
      educations: [{ school: 'MIT', degree: 'BACHELOR', major: 'CS', startDate: '2015-09-01' }],
      skills: ['TypeScript'],
      workExperiences: [{ company: 'Tech Corp', title: 'Developer', startDate: '2020-01-01' }],
      projects: [{ name: 'Project X', role: 'Lead', startDate: '2022-01-01' }],
      jobIntention: { industry: 'Tech' },
      attachment: 'resume.pdf',
    });

    expect(isResumeComplete(resume)).toBe(true);
  });

  it('should return true when completeness is 86% (6/7)', () => {
    const resume = createResume({
      id: 'resume-14',
      userId: 'user-14',
      name: 'Almost',
      basicInfo: { name: 'John' },
      educations: [{ school: 'MIT', degree: 'BACHELOR', major: 'CS', startDate: '2015-09-01' }],
      skills: ['TypeScript'],
      workExperiences: [{ company: 'Tech Corp', title: 'Developer', startDate: '2020-01-01' }],
      projects: [{ name: 'Project X', role: 'Lead', startDate: '2022-01-01' }],
      jobIntention: { industry: 'Tech' },
    });

    expect(isResumeComplete(resume)).toBe(true);
  });

  it('should return false when completeness is 57% (4/7)', () => {
    const resume = createResume({
      id: 'resume-15',
      userId: 'user-15',
      name: 'Partial',
      basicInfo: { name: 'Bob' },
      educations: [{ school: 'MIT', degree: 'BACHELOR', major: 'CS', startDate: '2015-09-01' }],
      skills: ['TypeScript'],
      jobIntention: { industry: 'Tech' },
    });

    expect(isResumeComplete(resume)).toBe(false);
  });

  it('should return false when completeness is 71% (5/7)', () => {
    const resume = createResume({
      id: 'resume-16',
      userId: 'user-16',
      name: 'More',
      basicInfo: { name: 'John' },
      educations: [{ school: 'MIT', degree: 'BACHELOR', major: 'CS', startDate: '2015-09-01' }],
      skills: ['TypeScript'],
      workExperiences: [{ company: 'Tech Corp', title: 'Developer', startDate: '2020-01-01' }],
      projects: [{ name: 'Project X', role: 'Lead', startDate: '2022-01-01' }],
    });

    expect(isResumeComplete(resume)).toBe(false);
  });

  it('should return false when completeness is 14%', () => {
    const resume = createResume({
      id: 'resume-17',
      userId: 'user-17',
      name: 'Empty',
      basicInfo: { name: 'John' },
    });

    expect(isResumeComplete(resume)).toBe(false);
  });
});

import { createResume } from '../../src/modules/resumes/domain/resume.types';

describe('createResume', () => {
  describe('with only required fields', () => {
    const resume = createResume({
      id: 'resume-1',
      userId: 'user-1',
      name: 'My Resume',
      basicInfo: { name: 'John Doe' },
    });

    it('should set id', () => {
      expect(resume.id).toBe('resume-1');
    });

    it('should set userId', () => {
      expect(resume.userId).toBe('user-1');
    });

    it('should set name', () => {
      expect(resume.name).toBe('My Resume');
    });

    it('should set basicInfo', () => {
      expect(resume.basicInfo).toEqual({ name: 'John Doe' });
    });

    it('should default isDefault to false', () => {
      expect(resume.isDefault).toBe(false);
    });

    it('should default jobIntention to null', () => {
      expect(resume.jobIntention).toBeNull();
    });

    it('should default educations to empty array', () => {
      expect(resume.educations).toEqual([]);
    });

    it('should default workExperiences to empty array', () => {
      expect(resume.workExperiences).toEqual([]);
    });

    it('should default projects to empty array', () => {
      expect(resume.projects).toEqual([]);
    });

    it('should default skills to empty array', () => {
      expect(resume.skills).toEqual([]);
    });

    it('should default attachment to null', () => {
      expect(resume.attachment).toBeNull();
    });

    it('should default completeness to 0', () => {
      expect(resume.completeness).toBe(0);
    });

    it('should set createdAt to a Date', () => {
      expect(resume.createdAt).toBeInstanceOf(Date);
    });

    it('should set updatedAt to a Date', () => {
      expect(resume.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('with all fields', () => {
    const fixedDate = new Date('2024-01-15T00:00:00.000Z');

    const basicInfo = {
      name: 'Jane Smith',
      gender: 'FEMALE' as const,
      birthday: '1995-06-20',
      email: 'jane@example.com',
      phone: '13800138000',
      avatar: 'https://example.com/avatar.jpg',
    };

    const education = {
      school: 'MIT',
      degree: 'BACHELOR' as const,
      major: 'Computer Science',
      startDate: '2013-09-01',
      endDate: '2017-06-30',
      description: 'Graduated with honors',
    };

    const workExperience = {
      company: 'Tech Corp',
      title: 'Senior Developer',
      startDate: '2020-01-01',
      endDate: '2023-12-31',
      description: 'Led backend team',
    };

    const resume = createResume({
      id: 'resume-2',
      userId: 'user-2',
      name: 'Professional Resume',
      basicInfo,
      isDefault: true,
      jobIntention: { industry: 'Internet', city: 'Beijing', salaryMin: 20000, salaryMax: 35000, jobType: 'FULL_TIME' },
      educations: [education],
      workExperiences: [workExperience],
      projects: [{ name: 'E-commerce Platform', role: 'Backend Lead', startDate: '2022-03-01', endDate: '2022-12-31', description: 'Built a scalable platform', techStack: ['Node.js', 'PostgreSQL'] }],
      skills: ['TypeScript', 'Node.js', 'PostgreSQL'],
      attachment: 'https://example.com/resume.pdf',
      completeness: 85,
      createdAt: fixedDate,
    });

    it('should preserve all provided values', () => {
      expect(resume.id).toBe('resume-2');
      expect(resume.userId).toBe('user-2');
      expect(resume.name).toBe('Professional Resume');
      expect(resume.basicInfo).toEqual(basicInfo);
      expect(resume.isDefault).toBe(true);
      expect(resume.jobIntention).toEqual({ industry: 'Internet', city: 'Beijing', salaryMin: 20000, salaryMax: 35000, jobType: 'FULL_TIME' });
      expect(resume.educations).toEqual([education]);
      expect(resume.workExperiences).toEqual([workExperience]);
      expect(resume.projects).toHaveLength(1);
      expect(resume.skills).toEqual(['TypeScript', 'Node.js', 'PostgreSQL']);
      expect(resume.attachment).toBe('https://example.com/resume.pdf');
      expect(resume.completeness).toBe(85);
      expect(resume.createdAt).toBe(fixedDate);
    });
  });

  describe('createResume with explicit defaults', () => {
    it('should allow overriding isDefault to true', () => {
      const resume = createResume({
        id: 'resume-3',
        userId: 'user-3',
        name: 'Default Resume',
        basicInfo: { name: 'Alice' },
        isDefault: true,
      });
      expect(resume.isDefault).toBe(true);
    });

    it('should allow providing educations', () => {
      const edu = { school: 'Harvard', degree: 'MASTER' as const, major: 'Economics', startDate: '2018-09-01' };
      const resume = createResume({
        id: 'resume-4',
        userId: 'user-4',
        name: 'Edu Resume',
        basicInfo: { name: 'Bob' },
        educations: [edu],
      });
      expect(resume.educations).toEqual([edu]);
    });

    it('should allow providing skills', () => {
      const resume = createResume({
        id: 'resume-5',
        userId: 'user-5',
        name: 'Skilled Resume',
        basicInfo: { name: 'Charlie' },
        skills: ['Python', 'Django'],
      });
      expect(resume.skills).toEqual(['Python', 'Django']);
    });
  });
});

import { ResumeUseCase } from '../../src/modules/resumes/application/resume.use-case';
import { createResume } from '../../src/modules/resumes/domain/resume.types';
import { IResumeRepository } from '../../src/modules/resumes/domain/resume.repository.interface';

function stubCompletenessService() {
  return { calculateCompleteness: jest.fn().mockReturnValue(50) };
}

function createResumeDTO(resume: ReturnType<typeof createResume>) {
  return {
    id: resume.id,
    userId: resume.userId,
    name: resume.name,
    isDefault: resume.isDefault,
    completeness: resume.completeness,
    attachment: resume.attachment,
    basicInfo: resume.basicInfo,
    jobIntention: resume.jobIntention,
    educations: resume.educations,
    workExperiences: resume.workExperiences,
    projects: resume.projects,
    skills: resume.skills,
    createdAt: resume.createdAt,
    updatedAt: resume.updatedAt,
  };
}

describe('ResumeUseCase', () => {
  let useCase: ResumeUseCase;
  let mockRepo: jest.Mocked<IResumeRepository>;
  let mockCompleteness: ReturnType<typeof stubCompletenessService>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockRepo = {
      findById: jest.fn(),
      findByUser: jest.fn(),
      findDefault: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      unsetDefaultByUser: jest.fn(),
    } as jest.Mocked<IResumeRepository>;
    mockCompleteness = stubCompletenessService();
    useCase = new ResumeUseCase(mockRepo, mockCompleteness);
  });

  describe('createResume', () => {
    it('should create resume and auto-set as default when first resume', async () => {
      mockRepo.findByUser.mockResolvedValue([]);

      const dto = { name: 'My Resume', skills: ['TypeScript'] };
      const result = await useCase.createResume('user-1', dto);

      expect(result.isDefault).toBe(true);
      expect(result.name).toBe('My Resume');
      expect(result.userId).toBe('user-1');
      expect(result.skills).toEqual(['TypeScript']);
      expect(mockCompleteness.calculateCompleteness).toHaveBeenCalled();
      expect(mockRepo.save).toHaveBeenCalledTimes(1);
    });

    it('should create resume without default when user already has resumes', async () => {
      const existing = createResume({
        id: 'r1',
        userId: 'user-1',
        name: 'Existing',
        basicInfo: { name: 'John' },
        isDefault: true,
      });
      mockRepo.findByUser.mockResolvedValue([existing]);

      const dto = { name: 'Second Resume' };
      const result = await useCase.createResume('user-1', dto);

      expect(result.isDefault).toBe(false);
    });

    it('should throw when user already has 3 resumes', async () => {
      const existing = Array.from({ length: 3 }, (_, i) =>
        createResume({
          id: `r${i + 1}`,
          userId: 'user-1',
          name: `Resume ${i + 1}`,
          basicInfo: { name: 'John' },
        }),
      );
      mockRepo.findByUser.mockResolvedValue(existing);

      await expect(useCase.createResume('user-1', { name: 'Fourth' })).rejects.toThrow(
        'Maximum 3 resumes per user',
      );
    });

    it('should map dto fields to domain resume', async () => {
      mockRepo.findByUser.mockResolvedValue([]);

      const dto = {
        name: 'Full Resume',
        phone: '13800000000',
        email: 'test@test.com',
        education: [{ school: 'MIT', degree: 'BACHELOR', major: 'CS' }],
        workExperience: [{ company: 'Corp', title: 'Dev' }],
        projects: [{ name: 'Proj', role: 'Lead' }],
        skills: ['TS', 'Node'],
      };
      const result = await useCase.createResume('user-1', dto);

      expect(result.basicInfo.phone).toBe('13800000000');
      expect(result.basicInfo.email).toBe('test@test.com');
      expect(result.educations).toHaveLength(1);
      expect(result.workExperiences).toHaveLength(1);
      expect(result.projects).toHaveLength(1);
      expect(result.skills).toEqual(['TS', 'Node']);
    });
  });

  describe('updateResume', () => {
    it('should update resume fields', async () => {
      const existing = createResume({
        id: 'r1',
        userId: 'user-1',
        name: 'Old Name',
        basicInfo: { name: 'Old Name' },
        skills: ['Old'],
      });
      mockRepo.findById.mockResolvedValue(existing);

      const dto = { name: 'New Name', skills: ['New'] };
      const result = await useCase.updateResume('r1', 'user-1', dto);

      expect(result.name).toBe('New Name');
      expect(result.skills).toEqual(['New']);
      expect(mockCompleteness.calculateCompleteness).toHaveBeenCalled();
      expect(mockRepo.save).toHaveBeenCalledTimes(1);
    });

    it('should throw if resume not found', async () => {
      mockRepo.findById.mockResolvedValue(null);

      await expect(useCase.updateResume('nonexistent', 'user-1', { name: 'X' })).rejects.toThrow(
        'Resume not found',
      );
    });

    it('should throw if user does not own resume', async () => {
      const existing = createResume({
        id: 'r1',
        userId: 'other-user',
        name: 'Mine',
        basicInfo: { name: 'Mine' },
      });
      mockRepo.findById.mockResolvedValue(existing);

      await expect(useCase.updateResume('r1', 'user-1', { name: 'X' })).rejects.toThrow(
        'Unauthorized',
      );
    });

    it('should recalculate completeness after update', async () => {
      const existing = createResume({
        id: 'r1',
        userId: 'user-1',
        name: 'Test',
        basicInfo: { name: 'Test' },
        completeness: 14,
      });
      mockRepo.findById.mockResolvedValue(existing);
      mockCompleteness.calculateCompleteness.mockReturnValue(86);

      const result = await useCase.updateResume('r1', 'user-1', { skills: ['New Skill'] });

      expect(result.completeness).toBe(86);
    });
  });

  describe('deleteResume', () => {
    it('should delete resume', async () => {
      const r1 = createResume({
        id: 'r1',
        userId: 'user-1',
        name: 'To Delete',
        basicInfo: { name: 'John' },
      });
      const r2 = createResume({
        id: 'r2',
        userId: 'user-1',
        name: 'Keep',
        basicInfo: { name: 'John' },
        isDefault: true,
      });
      mockRepo.findById.mockResolvedValue(r1);
      mockRepo.findByUser.mockResolvedValue([r1, r2]);

      await useCase.deleteResume('r1', 'user-1');

      expect(mockRepo.delete).toHaveBeenCalledWith('r1');
    });

    it('should throw when trying to delete the only resume', async () => {
      const only = createResume({
        id: 'only',
        userId: 'user-1',
        name: 'Only',
        basicInfo: { name: 'John' },
      });
      mockRepo.findById.mockResolvedValue(only);
      mockRepo.findByUser.mockResolvedValue([only]);

      await expect(useCase.deleteResume('only', 'user-1')).rejects.toThrow(
        'Cannot delete the only resume',
      );
    });

    it('should throw if resume not found', async () => {
      mockRepo.findById.mockResolvedValue(null);

      await expect(useCase.deleteResume('nonexistent', 'user-1')).rejects.toThrow('Resume not found');
    });

    it('should throw if user does not own resume', async () => {
      const resume = createResume({
        id: 'r1',
        userId: 'other-user',
        name: 'Mine',
        basicInfo: { name: 'Mine' },
      });
      mockRepo.findById.mockResolvedValue(resume);

      await expect(useCase.deleteResume('r1', 'user-1')).rejects.toThrow('Unauthorized');
    });
  });

  describe('setDefault', () => {
    it('should set the resume as default and unset others', async () => {
      const resume = createResume({
        id: 'r1',
        userId: 'user-1',
        name: 'Make Default',
        basicInfo: { name: 'John' },
        isDefault: false,
      });
      mockRepo.findById.mockResolvedValue(resume);

      await useCase.setDefault('r1', 'user-1');

      expect(mockRepo.unsetDefaultByUser).toHaveBeenCalledWith('user-1');
      expect(mockRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'r1', isDefault: true }),
      );
    });

    it('should throw if resume not found', async () => {
      mockRepo.findById.mockResolvedValue(null);

      await expect(useCase.setDefault('nonexistent', 'user-1')).rejects.toThrow('Resume not found');
    });

    it('should throw if user does not own resume', async () => {
      const resume = createResume({
        id: 'r1',
        userId: 'other-user',
        name: 'Mine',
        basicInfo: { name: 'Mine' },
      });
      mockRepo.findById.mockResolvedValue(resume);

      await expect(useCase.setDefault('r1', 'user-1')).rejects.toThrow('Unauthorized');
    });
  });

  describe('getResume', () => {
    it('should return resume DTO', async () => {
      const resume = createResume({
        id: 'r1',
        userId: 'user-1',
        name: 'My Resume',
        basicInfo: { name: 'John' },
        skills: ['TS'],
        completeness: 50,
      });
      mockRepo.findById.mockResolvedValue(resume);

      const result = await useCase.getResume('r1');

      expect(result.id).toBe('r1');
      expect(result.name).toBe('My Resume');
      expect(result.completeness).toBe(50);
    });

    it('should throw if resume not found', async () => {
      mockRepo.findById.mockResolvedValue(null);

      await expect(useCase.getResume('nonexistent')).rejects.toThrow('Resume not found');
    });
  });

  describe('getMyResumes', () => {
    it('should return all resumes for user with completeness', async () => {
      const r1 = createResume({
        id: 'r1',
        userId: 'user-1',
        name: 'A',
        basicInfo: { name: 'John' },
        completeness: 50,
        isDefault: true,
      });
      const r2 = createResume({
        id: 'r2',
        userId: 'user-1',
        name: 'B',
        basicInfo: { name: 'John' },
        completeness: 86,
      });
      mockRepo.findByUser.mockResolvedValue([r1, r2]);

      const results = await useCase.getMyResumes('user-1');

      expect(results).toHaveLength(2);
      expect(results[0].completeness).toBe(50);
      expect(results[1].completeness).toBe(86);
    });

    it('should return empty array when user has no resumes', async () => {
      mockRepo.findByUser.mockResolvedValue([]);

      const results = await useCase.getMyResumes('user-1');

      expect(results).toEqual([]);
    });
  });

  describe('uploadAttachment', () => {
    it('should update attachment field', async () => {
      const resume = createResume({
        id: 'r1',
        userId: 'user-1',
        name: 'Test',
        basicInfo: { name: 'Test' },
      });
      mockRepo.findById.mockResolvedValue(resume);
      mockCompleteness.calculateCompleteness.mockReturnValue(71);

      const result = await useCase.uploadAttachment('r1', 'user-1', 'https://cdn.example.com/file.pdf');

      expect(result.attachment).toBe('https://cdn.example.com/file.pdf');
      expect(mockRepo.save).toHaveBeenCalledTimes(1);
    });

    it('should recalculate completeness after attachment upload', async () => {
      const resume = createResume({
        id: 'r1',
        userId: 'user-1',
        name: 'Test',
        basicInfo: { name: 'Test' },
        completeness: 14,
      });
      mockRepo.findById.mockResolvedValue(resume);
      mockCompleteness.calculateCompleteness.mockReturnValue(43);

      const result = await useCase.uploadAttachment('r1', 'user-1', 'file.pdf');

      expect(result.completeness).toBe(43);
    });

    it('should throw if resume not found', async () => {
      mockRepo.findById.mockResolvedValue(null);

      await expect(
        useCase.uploadAttachment('nonexistent', 'user-1', 'file.pdf'),
      ).rejects.toThrow('Resume not found');
    });
  });
});

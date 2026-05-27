import { Injectable, Inject, Optional } from '@nestjs/common';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { IResumeRepository } from '../domain/resume.repository.interface';
import { createResume, Resume } from '../domain/resume.types';
import { calculateCompleteness } from '../domain/resume-completeness.service';
import { CreateResumeDto, UpdateResumeDto, ResumeDTO } from './resume.dto';

type CompletenessService = { calculateCompleteness: (resume: Resume) => number };

function toResumeDTO(resume: Resume): ResumeDTO {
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

@Injectable()
export class ResumeUseCase {
  constructor(
    @Inject(DI_TOKENS.RESUME_REPOSITORY) private readonly resumeRepo: IResumeRepository,
    @Optional() @Inject(DI_TOKENS.COMPLETENESS_SERVICE) private readonly completenessService: CompletenessService = { calculateCompleteness },
  ) {}

  async createResume(userId: string, dto: CreateResumeDto): Promise<ResumeDTO> {
    const userResumes = await this.resumeRepo.findByUser(userId);
    if (userResumes.length >= 3) {
      throw new Error('Maximum 3 resumes per user');
    }

    const isDefault = userResumes.length === 0;

    const resume = createResume({
      id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
      userId,
      name: dto.name,
      basicInfo: {
        name: dto.name,
        phone: dto.phone,
        email: dto.email,
      },
      isDefault,
      educations: dto.education ?? [],
      workExperiences: dto.workExperience ?? [],
      projects: dto.projects ?? [],
      skills: dto.skills ?? [],
    });

    resume.completeness = this.completenessService.calculateCompleteness(resume);

    await this.resumeRepo.save(resume);
    return toResumeDTO(resume);
  }

  async updateResume(id: string, userId: string, dto: UpdateResumeDto): Promise<ResumeDTO> {
    const resume = await this.resumeRepo.findById(id);
    if (!resume) throw new Error('Resume not found');
    if (resume.userId !== userId) throw new Error('Unauthorized');

    if (dto.name !== undefined) {
      resume.name = dto.name;
      resume.basicInfo.name = dto.name;
    }
    if (dto.phone !== undefined) resume.basicInfo.phone = dto.phone;
    if (dto.email !== undefined) resume.basicInfo.email = dto.email;
    if (dto.education !== undefined) resume.educations = dto.education;
    if (dto.workExperience !== undefined) resume.workExperiences = dto.workExperience;
    if (dto.projects !== undefined) resume.projects = dto.projects;
    if (dto.skills !== undefined) resume.skills = dto.skills;

    resume.completeness = this.completenessService.calculateCompleteness(resume);
    resume.updatedAt = new Date();

    await this.resumeRepo.save(resume);
    return toResumeDTO(resume);
  }

  async deleteResume(id: string, userId: string): Promise<void> {
    const resume = await this.resumeRepo.findById(id);
    if (!resume) throw new Error('Resume not found');
    if (resume.userId !== userId) throw new Error('Unauthorized');

    const userResumes = await this.resumeRepo.findByUser(userId);
    if (userResumes.length <= 1) {
      throw new Error('Cannot delete the only resume');
    }

    await this.resumeRepo.delete(id);
  }

  async setDefault(id: string, userId: string): Promise<void> {
    const resume = await this.resumeRepo.findById(id);
    if (!resume) throw new Error('Resume not found');
    if (resume.userId !== userId) throw new Error('Unauthorized');

    await this.resumeRepo.unsetDefaultByUser(userId);
    resume.isDefault = true;
    await this.resumeRepo.save(resume);
  }

  async getResume(id: string): Promise<ResumeDTO> {
    const resume = await this.resumeRepo.findById(id);
    if (!resume) throw new Error('Resume not found');
    return toResumeDTO(resume);
  }

  async getMyResumes(userId: string): Promise<ResumeDTO[]> {
    const resumes = await this.resumeRepo.findByUser(userId);
    return resumes.map(toResumeDTO);
  }

  async uploadAttachment(id: string, userId: string, attachment: string): Promise<ResumeDTO> {
    const resume = await this.resumeRepo.findById(id);
    if (!resume) throw new Error('Resume not found');
    if (resume.userId !== userId) throw new Error('Unauthorized');

    resume.attachment = attachment;
    resume.completeness = this.completenessService.calculateCompleteness(resume);
    resume.updatedAt = new Date();

    await this.resumeRepo.save(resume);
    return toResumeDTO(resume);
  }
}

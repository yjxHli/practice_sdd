import { Injectable, Inject } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { IResumeRepository } from '../domain/resume.repository.interface';
import {
  Resume,
  createResume,
  BasicInfo,
  Education,
  WorkExperience,
  Project,
} from '../domain/resume.types';

@Injectable()
export class PrismaResumeRepository implements IResumeRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Resume | null> {
    const record = await this.prisma.resume.findUnique({
      where: { id },
    });
    if (!record) return null;
    return this.toDomain(record);
  }

  async findByUser(userId: string): Promise<Resume[]> {
    const records = await this.prisma.resume.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return records.map((r) => this.toDomain(r));
  }

  async findDefault(userId: string): Promise<Resume | null> {
    const record = await this.prisma.resume.findFirst({
      where: { userId, isDefault: true },
    });
    if (!record) return null;
    return this.toDomain(record);
  }

  async save(resume: Resume): Promise<void> {
    const data = this.toPrisma(resume);
    const exists = await this.prisma.resume.findUnique({ where: { id: resume.id } });
    if (exists) {
      await this.prisma.resume.update({ where: { id: resume.id }, data });
    } else {
      await this.prisma.resume.create({ data: { id: resume.id, ...data } });
    }
  }

  async delete(id: string): Promise<void> {
    await this.prisma.resume.delete({ where: { id } });
  }

  async unsetDefaultByUser(userId: string): Promise<void> {
    await this.prisma.resume.updateMany({
      where: { userId },
      data: { isDefault: false },
    });
  }

  private toDomain(record: any): Resume {
    return createResume({
      id: record.id,
      userId: record.userId,
      name: record.name,
      basicInfo:
        typeof record.basicInfo === 'object' && record.basicInfo !== null
          ? (record.basicInfo as unknown as BasicInfo)
          : ({} as BasicInfo),
      isDefault: record.isDefault,
      jobIntention: record.jobIntention as any,
      educations: Array.isArray(record.educations)
        ? (record.educations as unknown as Education[])
        : [],
      workExperiences: Array.isArray(record.workExperiences)
        ? (record.workExperiences as unknown as WorkExperience[])
        : [],
      projects: Array.isArray(record.projects)
        ? (record.projects as unknown as Project[])
        : [],
      skills: Array.isArray(record.skills)
        ? (record.skills as unknown as string[])
        : [],
      attachment: record.attachment,
      completeness: record.completeness,
      createdAt: record.createdAt,
    });
  }

  private toPrisma(resume: Resume): any {
    return {
      userId: resume.userId,
      name: resume.name,
      isDefault: resume.isDefault,
      basicInfo: resume.basicInfo as any,
      jobIntention: resume.jobIntention as any,
      educations: resume.educations as any,
      workExperiences: resume.workExperiences as any,
      projects: resume.projects as any,
      skills: resume.skills as any,
      attachment: resume.attachment,
      completeness: resume.completeness,
      createdAt: resume.createdAt,
      updatedAt: resume.updatedAt,
    };
  }
}

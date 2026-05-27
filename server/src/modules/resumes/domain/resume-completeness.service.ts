import { Resume } from './resume.types';

export function calculateCompleteness(resume: Resume): number {
  let score = 0;
  const total = 7;
  if (resume.basicInfo.name) score++;
  if (resume.educations.length > 0) score++;
  if (resume.skills.length > 0) score++;
  if (resume.workExperiences.length > 0) score++;
  if (resume.projects.length > 0) score++;
  if (resume.jobIntention) score++;
  if (resume.attachment) score++;
  return Math.round((score / total) * 100);
}

export function isResumeComplete(resume: Resume): boolean {
  return calculateCompleteness(resume) >= 80;
}

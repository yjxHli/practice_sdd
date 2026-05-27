export interface BasicInfo {
  name: string;
  gender?: 'MALE' | 'FEMALE';
  birthday?: string;
  email?: string;
  phone?: string;
  avatar?: string;
}

export interface Education {
  school: string;
  degree: 'HIGH_SCHOOL' | 'ASSOCIATE' | 'BACHELOR' | 'MASTER' | 'PHD';
  major: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

export interface WorkExperience {
  company: string;
  title: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

export interface Project {
  name: string;
  role: string;
  startDate: string;
  endDate?: string;
  description?: string;
  techStack?: string[];
}

export interface Resume {
  id: string;
  userId: string;
  isDefault: boolean;
  name: string;
  basicInfo: BasicInfo;
  jobIntention: { industry?: string; city?: string; salaryMin?: number; salaryMax?: number; jobType?: string } | null;
  educations: Education[];
  workExperiences: WorkExperience[];
  projects: Project[];
  skills: string[];
  attachment: string | null;
  completeness: number;
  createdAt: Date;
  updatedAt: Date;
}

export function createResume(props: {
  id: string;
  userId: string;
  name: string;
  basicInfo: BasicInfo;
  isDefault?: boolean;
  jobIntention?: any;
  educations?: Education[];
  workExperiences?: WorkExperience[];
  projects?: Project[];
  skills?: string[];
  attachment?: string;
  completeness?: number;
  createdAt?: Date;
}): Resume {
  return {
    id: props.id,
    userId: props.userId,
    name: props.name,
    basicInfo: props.basicInfo,
    isDefault: props.isDefault ?? false,
    jobIntention: props.jobIntention ?? null,
    educations: props.educations ?? [],
    workExperiences: props.workExperiences ?? [],
    projects: props.projects ?? [],
    skills: props.skills ?? [],
    attachment: props.attachment ?? null,
    completeness: props.completeness ?? 0,
    createdAt: props.createdAt ?? new Date(),
    updatedAt: new Date(),
  };
}

import { PrismaClient, UserRole, UserStatus, CompanyStatus, JobType, JobStatus, ApplicationStatus, ApprovalStatus, NotificationType } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  await prisma.notification.deleteMany();
  await prisma.interviewApproval.deleteMany();
  await prisma.applicationTimeline.deleteMany();
  await prisma.application.deleteMany();
  await prisma.resume.deleteMany();
  await prisma.job.deleteMany();
  await prisma.user.deleteMany();
  await prisma.company.deleteMany();

  const password = await bcrypt.hash('123456', 10);

  const company1 = await prisma.company.create({
    data: {
      id: 'company-1',
      name: '字节跳动',
      description: '全球领先的互联网科技公司',
      scale: 'MORE_THAN_1000',
      industry: '互联网',
      address: '北京市海淀区',
      website: 'https://bytedance.com',
      status: CompanyStatus.ACTIVE,
    },
  });

  const company2 = await prisma.company.create({
    data: {
      id: 'company-2',
      name: '阿里巴巴',
      description: '中国最大的电商平台',
      scale: 'MORE_THAN_1000',
      industry: '电商',
      address: '杭州市余杭区',
      website: 'https://alibaba.com',
      status: CompanyStatus.ACTIVE,
    },
  });

  const admin = await prisma.user.create({
    data: { id: 'user-admin', phone: '13800000000', password, name: '系统管理员', role: UserRole.ADMIN, status: UserStatus.ACTIVE },
  });

  const hr1 = await prisma.user.create({
    data: { id: 'user-hr1', phone: '13800000001', password, name: '张HR', role: UserRole.HR, status: UserStatus.ACTIVE, companyId: company1.id },
  });

  const hr2 = await prisma.user.create({
    data: { id: 'user-hr2', phone: '13800000002', password, name: '李HR', role: UserRole.HR, status: UserStatus.ACTIVE, companyId: company2.id },
  });

  const candidate1 = await prisma.user.create({
    data: { id: 'user-candidate1', phone: '13800000003', password, name: '王求职', role: UserRole.CANDIDATE, status: UserStatus.ACTIVE },
  });

  const candidate2 = await prisma.user.create({
    data: { id: 'user-candidate2', phone: '13800000004', password, name: '赵求职', role: UserRole.CANDIDATE, status: UserStatus.ACTIVE },
  });

  const job1 = await prisma.job.create({
    data: {
      id: 'job-1', companyId: company1.id, title: '高级前端工程师', department: '技术部',
      location: '北京', type: JobType.FULL_TIME, salaryMin: 30000, salaryMax: 50000,
      description: '负责核心产品的前端架构设计和开发', requirements: '5年以上前端经验，精通React',
      headcount: 3, status: JobStatus.ACTIVE,
    },
  });

  const job2 = await prisma.job.create({
    data: {
      id: 'job-2', companyId: company1.id, title: '后端开发工程师', department: '技术部',
      location: '北京', type: JobType.FULL_TIME, salaryMin: 25000, salaryMax: 45000,
      description: '负责微服务架构设计和实现', requirements: '3年以上Node.js经验',
      headcount: 5, status: JobStatus.ACTIVE,
    },
  });

  const job3 = await prisma.job.create({
    data: {
      id: 'job-3', companyId: company2.id, title: '产品经理', department: '产品部',
      location: '杭州', type: JobType.FULL_TIME, salaryMin: 20000, salaryMax: 35000,
      description: '负责电商平台产品规划', requirements: '有电商产品经验优先',
      headcount: 2, status: JobStatus.ACTIVE,
    },
  });

  await prisma.resume.create({
    data: {
      id: 'resume-1', userId: candidate1.id, isDefault: true, name: '王求职的简历',
      basicInfo: { name: '王求职', gender: 'MALE', email: 'wang@example.com', phone: '13800000003' },
      educations: [{ school: '北京大学', degree: 'BACHELOR', major: '计算机科学', startDate: '2016-09', endDate: '2020-07' }],
      workExperiences: [{ company: '某科技公司', title: '前端工程师', startDate: '2020-08', endDate: '2023-06', description: '负责Web应用开发' }],
      projects: [{ name: '电商平台', role: '前端负责人', startDate: '2021-01', endDate: '2022-12', description: '基于React的电商平台' }],
      skills: ['React', 'TypeScript', 'Node.js'],
      completeness: 100,
    },
  });

  await prisma.resume.create({
    data: {
      id: 'resume-2', userId: candidate2.id, isDefault: true, name: '赵求职的简历',
      basicInfo: { name: '赵求职', gender: 'FEMALE', email: 'zhao@example.com', phone: '13800000004' },
      educations: [{ school: '浙江大学', degree: 'MASTER', major: '软件工程', startDate: '2018-09', endDate: '2021-07' }],
      workExperiences: [],
      projects: [],
      skills: ['Python', 'Java'],
      completeness: 70,
    },
  });

  const app1 = await prisma.application.create({
    data: {
      id: 'app-1', candidateId: candidate1.id, jobId: job1.id, companyId: company1.id, resumeId: 'resume-1',
      status: ApplicationStatus.APPLIED,
    },
  });

  await prisma.applicationTimeline.create({
    data: { applicationId: app1.id, fromStatus: null, toStatus: ApplicationStatus.APPLIED, operatorId: candidate1.id },
  });

  await prisma.notification.create({
    data: {
      receiverId: hr1.id, type: NotificationType.APPLICATION_SUBMITTED,
      title: '新的投递', content: '王求职投递了"高级前端工程师"职位',
      relatedId: app1.id, isRead: false,
    },
  });

  console.log('Seed data created successfully');
  console.log('   Admin: 13800000000 / 123456');
  console.log('   HR1:   13800000001 / 123456');
  console.log('   HR2:   13800000002 / 123456');
  console.log('   User1: 13800000003 / 123456');
  console.log('   User2: 13800000004 / 123456');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());

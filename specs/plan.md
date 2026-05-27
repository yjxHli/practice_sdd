# 企业级招聘管理系统 — 技术实现方案 (plan.md)

> 版本：v1.0  
> 基于：spec.md v1.1  
> 状态：终稿（可落地）  
> 技术栈：React + NestJS + MySQL + Redis

---

## 目录

1. [技术栈选型](#1-技术栈选型)
2. [项目结构](#2-项目结构)
3. [数据库设计](#3-数据库设计)
4. [API 设计](#4-api-设计)
5. [前端路由与页面设计](#5-前端路由与页面设计)
6. [状态管理](#6-状态管理)
7. [消息通知系统](#7-消息通知系统)
8. [文件上传方案](#8-文件上传方案)
9. [权限与安全](#9-权限与安全)
10. [边缘场景实现矩阵](#10-边缘场景实现矩阵)
11. [实现优先级与阶段划分](#11-实现优先级与阶段划分)
12. [验收标准](#12-验收标准)

---

## 1. 技术栈选型

### 1.1 前端

| 层 | 技术 | 选型理由 |
|----|------|----------|
| 框架 | **React 18 + TypeScript** | 生态成熟，组件化，类型安全 |
| 构建 | **Vite** | 开发热更新快，生产构建优化好 |
| UI 库（B 端 / Admin） | **Ant Design 5** | 企业级组件库，表格/表单/布局开箱即用 |
| UI 库（C 端） | **TailwindCSS** | 移动端 H5 适配轻量，自定义样式灵活 |
| 路由 | **React Router v6** | 嵌套路由、路由守卫（权限控制） |
| 状态管理 | **Zustand** | 轻量，TypeScript 友好，无 boilerplate |
| HTTP 请求 | **Axios** | 拦截器（Token 注入/刷新/错误处理） |
| 富文本 | **React Quill / Braft Editor** | 职位描述/任职要求的富文本编辑 |
| 实时通信 | **Socket.io (client)** | 投递状态变更、消息推送 |
| 表单校验（C 端） | **React Hook Form + Zod** | 简历编辑等复杂表单校验 |

### 1.2 后端

| 层 | 技术 | 选型理由 |
|----|------|----------|
| 运行时 | **Node.js 20 LTS** | 非阻塞 I/O，适合 IO 密集型招聘系统 |
| 框架 | **NestJS 10** | 模块化架构（Module/Controller/Service/Guard），企业级最佳实践 |
| 语言 | **TypeScript** | 全栈类型共享，减少联调 Bug |
| ORM | **Prisma** | 类型安全的数据库客户端，Schema 即文档，迁移管理 |
| 数据库 | **MySQL 8** | 关系型数据成熟稳定，支持 JSON 查询 |
| 缓存/会话 | **Redis 7** | Token 黑名单、短信验证码、实时会话 |
| JWT | **@nestjs/jwt** | Token 签发与验证 |
| 文件处理 | **Multer + Sharp** | 简历附件上传 + 图片压缩/裁剪（Logo） |
| 实时推送 | **Socket.io (server)** | 站内信即时通知 |
| 参数校验 | **class-validator + class-transformer** | DTO 校验装饰器 |
| 文档 | **Swagger (OpenAPI)** | 自动生成 API 文档 |

### 1.3 基础设施

| 层 | 技术 | 说明 |
|----|------|------|
| 容器化 | **Docker Compose** | 本地开发一键启动 MySQL + Redis + App |
| 文件存储（开发） | **本地磁盘 `uploads/`** | 生产可切换 MinIO / 阿里云 OSS |
| 环境变量 | **.env** | 统一管理配置 |

---

## 2. 项目结构

```
recruitment-platform/
├── client/                          # 前端（React + Vite）
│   ├── src/
│   │   ├── assets/                  # 静态资源
│   │   ├── components/              # 跨页面共享组件
│   │   │   ├── common/              # 通用组件（Loading/Empty/ErrorBoundary）
│   │   │   ├── layout/              # 布局组件（C端Layout/B端Layout/AdminLayout）
│   │   │   └── business/            # 业务组件（ResumeCard/JobCard/Timeline）
│   │   ├── pages/                   # 页面组件（按角色分目录）
│   │   │   ├── candidate/           # C端 - 求职者
│   │   │   │   ├── login/
│   │   │   │   ├── register/
│   │   │   │   ├── companies/       # 企业列表
│   │   │   │   ├── company-detail/  # 企业主页 + 职位列表
│   │   │   │   ├── resume/          # 简历管理
│   │   │   │   ├── applications/    # 我的投递
│   │   │   │   └── messages/        # 消息中心
│   │   │   ├── hr/                  # B端 - HR
│   │   │   │   ├── dashboard/       # 工作台概览
│   │   │   │   ├── company/         # 公司信息管理
│   │   │   │   ├── jobs/            # 职位管理
│   │   │   │   ├── applications/    # 投递管理（处理投递）
│   │   │   │   ├── interviews/      # 面试管理
│   │   │   │   ├── offers/          # Offer 管理
│   │   │   │   └── messages/        # 消息中心
│   │   │   ├── admin/               # 超级管理后台
│   │   │   │   ├── companies/       # 企业管理
│   │   │   │   ├── users/           # 用户管理
│   │   │   │   └── dashboard/       # 全局数据看板
│   │   │   └── shared/              # 共享访问页面（404/403/修改密码）
│   │   ├── hooks/                   # 自定义 Hooks
│   │   ├── stores/                  # Zustand stores
│   │   ├── services/                # API 调用（Axios 实例）
│   │   ├── types/                   # TypeScript 类型定义
│   │   ├── utils/                   # 工具函数
│   │   ├── router/                  # 路由配置 + 路由守卫
│   │   └── App.tsx
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── tsconfig.json
│
├── server/                          # 后端（NestJS）
│   ├── prisma/
│   │   ├── schema.prisma            # 数据库模型定义
│   │   └── seed.ts                  # 种子数据
│   ├── src/
│   │   ├── main.ts                  # 入口（Swagger/CORS/ValidationPipe）
│   │   ├── app.module.ts
│   │   ├── common/                  # 全局通用模块
│   │   │   ├── decorators/          # @CurrentUser @Roles 等自定义装饰器
│   │   │   ├── guards/              # JwtAuthGuard / RolesGuard
│   │   │   ├── filters/             # AllExceptionsFilter
│   │   │   ├── interceptors/        # TransformInterceptor（统一响应格式）
│   │   │   ├── pipes/               # ValidationPipe 配置
│   │   │   └── constants/           # 常量定义
│   │   ├── modules/                 # 业务模块（按领域拆分）
│   │   │   ├── auth/                # 认证模块
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── auth.module.ts
│   │   │   │   ├── dto/             # 登录/注册/修改密码 DTO
│   │   │   │   └── strategies/      # JwtStrategy
│   │   │   ├── users/               # 用户模块
│   │   │   ├── companies/           # 企业模块
│   │   │   ├── jobs/                # 职位模块
│   │   │   ├── resumes/             # 简历模块
│   │   │   ├── applications/        # 投递模块（核心流程）
│   │   │   ├── interviews/          # 面试模块
│   │   │   ├── offers/              # Offer 模块
│   │   │   ├── messages/            # 消息通知模块
│   │   │   ├── notifications/       # 站内信模块
│   │   │   └── admin/               # 超级管理后台模块
│   │   ├── gateway/                 # WebSocket Gateway
│   │   │   └── notification.gateway.ts
│   │   └── upload/                  # 文件上传模块
│   ├── test/                        # E2E 测试
│   ├── uploads/                     # 上传文件存储
│   ├── .env
│   ├── nest-cli.json
│   └── package.json
│
├── docker-compose.yml               # MySQL + Redis
└── README.md
```

---

## 3. 数据库设计

### 3.1 Prisma Schema 核心模型

> 以下为完整 Schema，每张表都包含 `createdAt` / `updatedAt` 时间戳。

```prisma
// prisma/schema.prisma

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// ==================== 用户体系 ====================

enum UserRole {
  CANDIDATE  // 求职者
  HR         // 企业 HR
  ADMIN      // 超级管理员
}

enum UserStatus {
  ACTIVE
  DISABLED   // 被超级管理员禁用
}

model User {
  id           String     @id @default(cuid())
  phone        String     @unique                        // 手机号，登录凭证
  password     String                                    // bcrypt 加密
  name         String?                                   // 真实姓名
  role         UserRole  @default(CANDIDATE)
  status       UserStatus @default(ACTIVE)
  companyId    String?                                   // HR 所属企业 ID（CANDIDATE/ADMIN 为 null）
  company      Company?  @relation("CompanyUsers", fields: [companyId], references: [id])

  // 关联
  resumes      Resume[]
  applications Application[]  @relation("CandidateApplications")
  sentMessages Notification[] @relation("SenderMessages")
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
}

// ==================== 企业管理 ====================

enum CompanyStatus {
  ACTIVE
  DISABLED     // 超级管理员禁用
}

model Company {
  id          String        @id @default(cuid())
  name        String        @unique
  logo        String?                               // 图片 URL
  description String                                // 公司简介
  scale       String?                               // 0-50人 / 50-200人 / 200-1000人 / 1000人+
  industry    String?
  address     String                                // 办公地址
  website     String?
  status      CompanyStatus @default(ACTIVE)

  // 关联
  users       User[]        @relation("CompanyUsers")
  jobs        Job[]
  applications Application[] @relation("CompanyApplications")
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt
}

// ==================== 职位管理 ====================

enum JobType {
  FULL_TIME    // 全职
  PART_TIME    // 兼职
  INTERNSHIP   // 实习
}

enum JobStatus {
  ACTIVE       // 上架中
  INACTIVE     // 已下架
}

model Job {
  id            String     @id @default(cuid())
  companyId     String
  company       Company    @relation(fields: [companyId], references: [id])
  title         String
  department    String
  location      String
  type          JobType
  salaryMin     Int                                  // 薪资下限
  salaryMax     Int                                  // 薪资上限
  description   String                               // 富文本 HTML
  requirements  String                               // 任职要求 富文本 HTML
  headcount     Int
  status        JobStatus @default(ACTIVE)
  deadline      DateTime?
  publishedAt   DateTime  @default(now())

  // 关联
  applications  Application[]
  createdAt     DateTime   @default(now())
  updatedAt     DateTime   @updatedAt
}

// ==================== 简历管理 ====================

model Resume {
  id            String          @id @default(cuid())
  userId        String
  user          User            @relation(fields: [userId], references: [id])
  isDefault     Boolean         @default(false)           // 是否默认简历
  name          String                                    // 简历名称（用户自定义，如"我的简历v2"）

  // 基本信息（JSON 存储，灵活扩展）
  basicInfo     Json                                      // { name, phone, email, location, avatar }
  // 求职意向
  jobIntention  Json?                                     // { expectedPosition, expectedSalary, expectedCity, availableDate }
  // 教育经历（JSON 数组）
  educations    Json                                      // [{ school, major, degree, startDate, endDate }]
  // 工作经历（JSON 数组）
  workExperiences Json?                                   // [{ company, title, startDate, endDate, description }]
  // 项目经验（JSON 数组）
  projects      Json?                                     // [{ name, role, startDate, endDate, description }]
  // 技能标签
  skills        Json                                      // ["JavaScript", "React", "TypeScript"]
  // 附件简历
  attachment    String?                                   // 上传文件 URL

  completeness  Int             @default(0)               // 完整度百分比 0-100（自动计算）

  // 关联
  applications  Application[]
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt
}

// ==================== 投递管理 ====================

enum ApplicationStatus {
  APPLIED           // 已投递
  VIEWED            // 被查看
  INTERVIEW_INVITED // 邀约面试
  INTERVIEW_PASSED  // 面试通过
  OFFER_SENT        // 已发送 Offer
  OFFER_ACCEPTED    // 已确认
  OFFER_DECLINED    // 已拒绝
  NOT_SUITABLE      // 不合适
  WITHDRAWN         // 撤回（求职者自行撤回）—— 预留
}

model Application {
  id              String            @id @default(cuid())
  candidateId     String
  candidate       User              @relation("CandidateApplications", fields: [candidateId], references: [id])
  jobId           String
  job             Job               @relation(fields: [jobId], references: [id])
  companyId       String
  company         Company           @relation("CompanyApplications", fields: [companyId], references: [id])
  resumeId        String
  resume          Resume            @relation(fields: [resumeId], references: [id])
  status          ApplicationStatus @default(APPLIED)
  isDeleted       Boolean           @default(false)        // 企业被禁用时的软删除标记

  // 面试相关
  interviewTime   DateTime?
  interviewLocation String?                                // 线下地址 or 线上链接
  interviewer     String?
  interviewNotes  String?                                  // HR 面试反馈（内部可见）

  // Offer 相关
  offerSalary     String?                                  // Offer 薪资说明
  offerOnboardDate DateTime?                               // 入职时间
  offerBenefits   String?                                  // 福利说明
  offerSentAt     DateTime?
  offerResponseAt DateTime?                                // 求职者确认/拒绝时间

  // 不合适原因
  notSuitableReason String?

  // 关联
  timeline        ApplicationTimeline[]                    // 状态变更时间线
  createdAt       DateTime          @default(now())
  updatedAt       DateTime          @updatedAt
}

// 投递时间线（每条状态变更记录）
model ApplicationTimeline {
  id              String            @id @default(cuid())
  applicationId   String
  application     Application       @relation(fields: [applicationId], references: [id])
  fromStatus      ApplicationStatus?
  toStatus        ApplicationStatus
  operatorId      String?                                  // 操作人（HR 或求职者）
  remark          String?                                  // 操作备注
  createdAt       DateTime          @default(now())
}

// ==================== 面试审批 ====================

enum ApprovalStatus {
  PENDING
  APPROVED
  REJECTED
}

model InterviewApproval {
  id              String           @id @default(cuid())
  applicationId   String
  application     Application      @relation(fields: [applicationId], references: [id])
  approverId      String                                    // 审批人（同公司 HR）
  status          ApprovalStatus   @default(PENDING)
  comment         String?
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt
}

// ==================== 消息通知 ====================

enum NotificationType {
  APPLICATION_SUBMITTED     // 简历投递成功 → HR
  RESUME_VIEWED             // 简历被查看 → 求职者
  INTERVIEW_INVITED         // 面试邀约 → 求职者
  INTERVIEW_RESPONDED       // 面试邀约确认/拒绝 → HR
  APPROVAL_RESULT           // 审批通过/不通过 → HR
  MARKED_NOT_SUITABLE       // 标记不合适 → 求职者
  OFFER_SENT                // Offer 发送 → 求职者
  OFFER_RESPONDED           // Offer 确认/拒绝 → HR
  COMPANY_DISABLED          // 企业被禁用 → 该企业 HR
}

model Notification {
  id              String           @id @default(cuid())
  receiverId      String                                    // 接收方用户 ID
  receiver        User             @relation("SenderMessages", fields: [receiverId], references: [id])
  type            NotificationType
  title           String
  content         String
  isRead          Boolean          @default(false)
  relatedId       String?                                   // 关联业务 ID（如 applicationId / jobId）
  createdAt       DateTime         @default(now())
}

// ==================== 索引 ====================

// 注意：以下索引需在 schema 中用 @@index 或 @@unique 声明

// User: phone (unique)
// Company: name (unique)
// Application: candidateId + jobId (unique) — 防止重复投递
// Notification: receiverId + isRead — 高效查询未读消息
// ApplicationTimeline: applicationId + createdAt — 时间线排序
```

### 3.2 关键索引策略

| 表 | 索引 | 原因 |
|----|------|------|
| `Application` | `(candidateId, jobId)` **Unique** | 防重复投递（spec 7.2） |
| `Application` | `(companyId, status)` | HR 按公司+状态筛选投递 |
| `Application` | `(candidateId, status)` | 求职者查看我的投递 |
| `Notification` | `(receiverId, isRead, createdAt)` | 消息中心列表 + 未读计数 |
| `Job` | `(companyId, status)` | 公司职位列表查询 |
| `Resume` | `(userId, isDefault)` | 快速查找默认简历 |

### 3.3 简历完整度计算逻辑

```typescript
function calculateCompleteness(resume: Resume): number {
  let score = 0;
  const total = 6; // 6 个模块

  // 基本信息必须有 name/phone
  if (resume.basicInfo?.name && resume.basicInfo?.phone) score += 1;
  // 至少一段教育经历
  if (resume.educations?.length > 0) score += 1;
  // 至少一段工作经历或项目经验
  if (resume.workExperiences?.length > 0 || resume.projects?.length > 0) score += 1;
  // 求职意向
  if (resume.jobIntention?.expectedPosition) score += 1;
  // 技能标签
  if (resume.skills?.length > 0) score += 1;
  // 有头像
  if (resume.basicInfo?.avatar) score += 1;

  return Math.round((score / total) * 100);
}
```

**完善的判定标准**（spec 6.3）：`basicInfo 有 name/phone` + `至少一段教育经历` + `至少一段工作经历或项目经验`。

---

## 4. API 设计

### 4.1 统一约定

- **Base URL**: `/api/v1`
- **响应格式**:

```typescript
// 成功
{ "code": 0, "data": T, "message": "ok" }

// 失败
{ "code": 40001, "data": null, "message": "手机号已被注册" }
```

- **认证方式**: `Authorization: Bearer <token>`
- **分页请求**: `?page=1&pageSize=20`
- **分页响应**: `{ "items": T[], "total": number, "page": number, "pageSize": number }`

### 4.2 认证模块 `/auth`

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/auth/register` | 手机号+密码注册 | 公开 |
| POST | `/auth/login` | 手机号+密码登录 | 公开 |
| POST | `/auth/change-password` | 修改密码 | 登录用户 |
| GET | `/auth/profile` | 获取当前用户信息 | 登录用户 |

**POST `/auth/register`**
```json
// Request
{ "phone": "13800138000", "password": "abc123", "name": "张三", "role": "CANDIDATE" }
// Response
{ "code": 0, "data": { "token": "xxx", "user": { "id": "xxx", "phone": "13800138000", "role": "CANDIDATE" } } }
```

**POST `/auth/login`**
```json
// Request
{ "phone": "13800138000", "password": "abc123" }
// Response
{ "code": 0, "data": { "token": "xxx", "expiresIn": 86400, "user": { "id": "xxx", "name": "张三", "role": "HR", "companyId": "xxx" } } }
```

> **边缘处理**：若用户被超级管理员禁用（`status === DISABLED`），登录时返回 `40301 "账号已被禁用，请联系管理员"`。

### 4.3 企业模块 `/companies`

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/companies` | 企业列表（仅 ACTIVE） | 公开 |
| GET | `/companies/:id` | 企业详情 | 公开 |
| GET | `/companies/:id/jobs` | 企业下上架中的职位 | 公开 |
| PUT | `/companies/:id` | 编辑本公司信息 | HR（本公司） |
| GET | `/companies/my` | HR 查看本公司信息 | HR |

> **注意**：`GET /companies` 和 `GET /companies/:id` 对**求职者端公开**，但仅返回 `status === ACTIVE` 的企业。被禁用的企业对求职者不可见（spec 4.4）。

### 4.4 职位模块 `/jobs`

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/jobs` | 创建职位 | HR（本公司） |
| PUT | `/jobs/:id` | 编辑职位 | HR（本公司） |
| PATCH | `/jobs/:id/status` | 上架/下架 | HR（本公司） |
| DELETE | `/jobs/:id` | 删除职位 | HR（本公司） |
| GET | `/jobs/my` | HR 查看本公司所有职位 | HR（本公司） |
| GET | `/jobs/:id` | 职位详情 | 公开 |

> **边缘处理**（spec 11）：下架职位不影响已有投递记录，求职端仍可查看该投递状态。

### 4.5 简历模块 `/resumes`

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/resumes` | 创建简历 | 求职者 |
| GET | `/resumes` | 获取我的所有简历 | 求职者 |
| GET | `/resumes/:id` | 获取简历详情 | 求职者/HR(投递关联) |
| PUT | `/resumes/:id` | 更新简历 | 求职者（本人） |
| DELETE | `/resumes/:id` | 删除简历 | 求职者（本人） |
| PATCH | `/resumes/:id/default` | 设为默认简历 | 求职者（本人） |
| POST | `/resumes/:id/attachment` | 上传附件简历 | 求职者（本人） |

> **简历完整度**：后端在每次更新简历后自动重新计算 `completeness` 字段，前端无需手动计算。

### 4.6 投递模块 `/applications`（核心）

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/applications` | 投递简历 | 求职者 |
| GET | `/applications/my` | 我的投递列表（求职者视角） | 求职者 |
| GET | `/applications/my/:id` | 投递详情+时间线 | 求职者 |
| GET | `/applications/company` | 公司投递列表（HR 视角） | HR |
| GET | `/applications/company/:id` | 投递详情（HR 视角） | HR |
| PATCH | `/applications/:id/view` | 标记已查看 | HR |
| PATCH | `/applications/:id/not-suitable` | 标记不合适 | HR |
| POST | `/applications/:id/interview` | 发送面试邀约 | HR |
| PATCH | `/applications/:id/interview-result` | 填写面试反馈+标记通过/不通过 | HR |
| POST | `/applications/:id/offer` | 发送 Offer | HR |
| PATCH | `/applications/:id/offer-respond` | 求职者确认/拒绝 Offer | 求职者 |

**POST `/applications`（投递）** — 关键业务逻辑：
```json
// Request
{ "jobId": "xxx", "resumeId": "xxx" }
// 校验逻辑:
// 1. 求职者简历是否完善（completeness 是否达标）
// 2. 该职位是否上架中（status === ACTIVE）
// 3. 该公司是否 ACTIVE
// 4. 是否已投递过该职位（(candidateId, jobId) unique 约束）
// 5. 创建 Application (status=APPLIED)
// 6. 写入 ApplicationTimeline
// 7. 创建 Notification → 通知该公司所有 HR
// 8. 通过 WebSocket 推送实时通知
```

**PATCH `/applications/:id/not-suitable`（标记不合适）**
```json
// Request
{ "reason": "经验不匹配" }
// 效果: status → NOT_SUITABLE, 写入时间线, 通知求职者
```

**POST `/applications/:id/interview`（面试邀约）**
```json
// Request
{ "time": "2026-06-10T14:00:00Z", "location": "视频会议-腾讯会议 123456", "interviewer": "李经理", "notes": "请准备个人作品集" }
// 效果: status → INTERVIEW_INVITED, 写入面试信息, 通知求职者
```

**POST `/applications/:id/offer`（发送 Offer）— 校验约束**
```json
// Request
{ "salary": "25K-30K", "onboardDate": "2026-07-01", "benefits": "五险一金、14薪" }
// 前置校验: 必须有审批通过记录 (InterviewApproval.status === APPROVED)
// 效果: status → OFFER_SENT, 写入 Offer 信息, 通知求职者
```

### 4.7 审批模块 `/approvals`

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/approvals` | 发起审批（HR 标记面试通过时自动触发） | HR |
| GET | `/approvals/pending` | 待审批列表 | 审批人 |
| PATCH | `/approvals/:id` | 审批通过/不通过 | 审批人 |

> 审批人是同公司的另一 HR 或招聘负责人，通过 `Company.approvers` 多对多关系（或 User 上标记 isApprover 字段）配置。

### 4.8 Offer 模块 `/offers`

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/offers/my` | 我的 Offer 列表（求职者） | 求职者 |
| PATCH | `/offers/:id/respond` | 确认/拒绝 Offer | 求职者 |

### 4.9 站内信模块 `/notifications`

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/notifications` | 消息列表（分页） | 登录用户 |
| GET | `/notifications/unread-count` | 未读消息数 | 登录用户 |
| PATCH | `/notifications/:id/read` | 标记已读 | 登录用户 |
| PATCH | `/notifications/read-all` | 全部标记已读 | 登录用户 |

### 4.10 超级管理员模块 `/admin`

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/admin/companies` | 企业列表（含已禁用） | ADMIN |
| POST | `/admin/companies` | 创建企业 | ADMIN |
| PUT | `/admin/companies/:id` | 编辑企业 | ADMIN |
| PATCH | `/admin/companies/:id/status` | 启用/禁用企业 | ADMIN |
| GET | `/admin/users` | 用户列表 | ADMIN |
| PATCH | `/admin/users/:id/status` | 启用/禁用用户 | ADMIN |
| GET | `/admin/stats` | 全局数据看板 | ADMIN |

**PATCH `/admin/companies/:id/status`（禁用企业）— 最复杂边缘场景**
```json
// Request
{ "status": "DISABLED" }
// 后端原子操作:
// 1. Company.status = DISABLED
// 2. 该公司所有 Job.status = INACTIVE（下架所有职位）
// 3. 该公司所有 Application.isDeleted = true（软删除投递记录）
// 4. 创建 Notification（类型: COMPANY_DISABLED）→ 通知该公司所有 HR
// 5. WebSocket 推送 "company_disabled" 事件 → 该企业所有 HR 在线收到弹窗提示
```

### 4.11 文件上传 `/upload`

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/upload/image` | 上传图片（Logo/头像），返回 URL | 登录用户 |
| POST | `/upload/attachment` | 上传简历附件（PDF/Word），返回 URL | 求职者 |

---

## 5. 前端路由与页面设计

### 5.1 路由结构

```
// 公开路由
/login                        → 登录页
/register                     → 注册页

// C端 - 求职者路由（需要 CANDIDATE 角色）
/companies                    → 企业列表页
/companies/:id                → 企业详情页（含职位列表）
/resumes                      → 简历管理列表
/resumes/create               → 创建简历
/resumes/:id/edit             → 编辑简历
/applications                 → 我的投递列表
/applications/:id             → 投递详情（时间线）
/offers                       → 我的 Offer
/messages                     → 消息中心
/settings/password            → 修改密码

// B端 - HR 路由（需要 HR 角色 + 本公司校验）
/hr/dashboard                 → 工作台概览
/hr/company                   → 公司信息管理
/hr/company/edit              → 编辑公司信息
/hr/jobs                      → 职位管理列表
/hr/jobs/create               → 发布职位
/hr/jobs/:id/edit             → 编辑职位
/hr/applications              → 投递管理列表
/hr/applications/:id          → 投递详情（处理投递）
/hr/interviews                → 面试管理
/hr/offers                    → Offer 管理
/hr/approvals                 → 审批管理
/hr/messages                  → 消息中心
/hr/settings/password         → 修改密码

// 超级管理后台路由（需要 ADMIN 角色）
/admin/dashboard              → 全局数据看板
/admin/companies              → 企业管理
/admin/companies/create       → 创建企业
/admin/companies/:id/edit     → 编辑企业
/admin/users                  → 用户管理

// 共享路由
/403                          → 无权限
/404                          → 页面不存在
```

### 5.2 路由守卫实现逻辑

```
┌─────────────────────────────────────────────────┐
│                   Router Guard                    │
├─────────────────────────────────────────────────┤
│ 1. 检查 localStorage 中是否有 token              │
│    ├─ 无 → 重定向 /login （公开路由除外）          │
│    └─ 有 → 步骤 2                                │
│                                                   │
│ 2. 检查 user.role 是否匹配路由要求                │
│    ├─ 不匹配 → 重定向 /403                        │
│    └─ 匹配 → 渲染页面                              │
│                                                   │
│ 3. HR 路由额外校验: 是否有所属企业 (companyId)     │
│    ├─ 无 → 重定向 /403                            │
│    └─ 有 → 渲染                                   │
│                                                   │
│ 4. 超级管理员禁用校验: 登录时检查 status           │
│    ├─ DISABLED → 清空 token, 跳转 /login?disabled │
│    └─ ACTIVE → 正常访问                            │
└─────────────────────────────────────────────────┘
```

### 5.3 关键页面交互设计

#### 5.3.1 C端 - 企业列表页 `/companies`

```
┌──────────────────────────────────────────────┐
│  🔍 搜索企业名称              [求职者导航栏]  │
├──────────────────────────────────────────────┤
│ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│ │ 公司A    │ │ 公司B    │ │ 公司C    │      │
│ │ 行业/规模 │ │ 行业/规模 │ │ 行业/规模 │      │
│ │ 在招: 3人 │ │ 在招: 0人 │ │ 在招: 5人 │      │
│ │ [查看详情]│ │ [查看详情]│ │ [查看详情]│      │
│ └──────────┘ └──────────┘ └──────────┘      │
│  (正常展示)   (置灰 + "暂无在招")  (正常展示) │
└──────────────────────────────────────────────┘
```

- 数据来源：`GET /companies`（仅返回 ACTIVE 企业）
- 在招职位数为0时卡片置灰，文案提示（spec 5.3 / 11）

#### 5.3.2 C端 - 投递操作流程

```
选择职位 → 点击"立即投递"
    ├─ 未登录 → 跳转登录页，登录后回到该页面
    ├─ 简历未完善 → 强制跳转 /resumes/create 或 /resumes/:id/edit
    │   └─ 完善后自动回到投递确认页面
    ├─ 已投递过该职位 → Toast 提示 "您已向该职位投递过简历"
    └─ 正常投递 → 弹出简历选择弹窗
         ├─ 单选简历（默认选中 default 简历）
         ├─ 可切换其他简历
         └─ 确认 → POST /applications → 成功 Toast → 跳转 /applications/:id
```

#### 5.3.3 C端 - 投递时间线页 `/applications/:id`

```
┌──────────────────────────────────────────────┐
│  前端工程师 - XX公司                          │
│  当前状态: 邀约面试  🟡                       │
├──────────────────────────────────────────────┤
│  📅 时间线                                    │
│  ┌─────────────────────────────────┐         │
│  │ ● 已投递        2026-05-27 10:00│         │
│  │ ● 被查看        2026-05-27 14:30│         │
│  │ ● 邀约面试      2026-05-28 09:00│  ← 当前 │
│  │ ○ 面试通过              —       │         │
│  │ ○ 已发送 Offer           —       │         │
│  │ ○ 已确认                 —       │         │
│  └─────────────────────────────────┘         │
│                                              │
│  面试信息（如有）:                             │
│  时间: 2026-06-01 14:00                       │
│  地点: 腾讯会议 123456                        │
│  备注: 请准备作品集                           │
│  [确认参加] [拒绝]                            │
└──────────────────────────────────────────────┘
```

#### 5.3.4 B端 - HR 工作台 `/hr/dashboard`

```
┌──────────────────────────────────────────────┐
│  [公司名称] 工作台            [HR导航栏]      │
├──────────────────────────────────────────────┤
│ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│ │ 待处理投递│ │ 今日新增 │ │ 各职位投递统计│  │
│ │    12     │ │    5     │ │  柱状图/表格  │  │
│ └──────────┘ └──────────┘ └──────────────┘  │
│                                              │
│ 快捷入口:                                     │
│ [查看投递列表]  [发布职位]  [面试安排]        │
└──────────────────────────────────────────────┘
```

#### 5.3.5 B端 - 投递管理列表 `/hr/applications`

```
┌──────────────────────────────────────────────┐
│  投递管理  [筛选: 职位▼] [状态▼] [日期范围]   │
├──────────────────────────────────────────────┤
│ 姓名 | 职位 | 投递时间 | 状态 | 操作         │
│ ──────────────────────────────────────────── │
│ 张三 | 前端  | 05-27 | 已投递 | [查看][查看] │
│ 李四 | 后端  | 05-26 | 已查看 | [邀约][不合]│
│ 王五 | 产品  | 05-25 | 面试   | [反馈][Offer]│
│ ...                                         │
├──────────────────────────────────────────────┤
│                分页控件                       │
└──────────────────────────────────────────────┘

操作按钮根据状态动态显示:
┌──────────────────────────────────────────────────┐
│ 当前状态         │ 可用操作                        │
├──────────────────────────────────────────────────┤
│ 已投递(APPLIED)  │ 查看简历, 标记已查看, 不合适    │
│ 被查看(VIEWED)   │ 查看简历, 邀约面试, 不合适      │
│ 邀约面试(INVITED)│ 查看简历, 面试反馈, 不合适      │
│ 面试通过(PASSED) │ 查看简历, 发起审批, 不合适      │
│ 已发送Offer      │ 查看简历                        │
│ 已确认/已拒绝    │ 查看简历（只读）                │
│ 不合适           │ 查看简历（只读）                │
└──────────────────────────────────────────────────┘
```

---

## 6. 状态管理

### 6.1 Zustand Store 设计

```typescript
// stores/authStore.ts — 认证状态
interface AuthStore {
  token: string | null;
  user: { id: string; phone: string; name: string; role: UserRole; companyId?: string } | null;
  isAuthenticated: boolean;
  login: (phone: string, password: string) => Promise<void>;
  register: (data: RegisterDto) => Promise<void>;
  logout: () => void;
  fetchProfile: () => Promise<void>;
  changePassword: (oldPwd: string, newPwd: string) => Promise<void>;
}

// stores/notificationStore.ts — 消息通知（全局）
interface NotificationStore {
  unreadCount: number;
  setUnreadCount: (count: number) => void;
  fetchUnreadCount: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
}

// stores/applicationStore.ts — 投递管理（HR/求职者共享）
interface ApplicationStore {
  applications: Application[];
  total: number;
  loading: boolean;
  filters: ApplicationFilter;
  fetchApplications: (role: 'candidate' | 'hr') => Promise<void>;
  updateStatus: (id: string, status: ApplicationStatus, data?: any) => Promise<void>;
  setFilters: (filters: Partial<ApplicationFilter>) => void;
}
```

### 6.2 全局未读消息轮询 + WebSocket 推送

```
┌─────────────────────────────────────────────────┐
│              消息通知机制                         │
├─────────────────────────────────────────────────┤
│                                                   │
│ 1. 页面加载时: GET /notifications/unread-count    │
│ 2. 建立 WebSocket 连接（带上 token 认证）          │
│ 3. 服务端在以下事件发生时推送:                      │
│    - 新投递 → HR 在线收到弹窗                      │
│    - 状态变更 → 求职者收到通知                     │
│    - 企业被禁用 → HR 收到弹窗                      │
│ 4. 收到推送消息时:                                 │
│    - 更新 notificationStore.unreadCount            │
│    - 显示 Toast 提示                               │
│    - 企业被禁用 → 弹窗 + 跳转提示页                │
│ 5. 用户切换页面/退出时: 断开 WebSocket             │
│                                                   │
└─────────────────────────────────────────────────┘
```

---

## 7. 消息通知系统

### 7.1 通知事件 → 模板映射

| 事件类型 | 标题 | 内容模板 | 发送时机 |
|---------|------|---------|---------|
| `APPLICATION_SUBMITTED` | 新的简历投递 | 「{求职者姓名} 投递了 {职位名称}」 | `POST /applications` 成功后 |
| `RESUME_VIEWED` | 简历被查看 | 「您投递的 {职位名称} 简历已被 HR 查看」 | `PATCH /applications/:id/view` |
| `INTERVIEW_INVITED` | 面试邀约 | 「{公司名称} 邀请您参加 {职位名称} 面试」 | `POST /applications/:id/interview` |
| `INTERVIEW_RESPONDED` | 面试确认结果 | 「{求职者姓名} 已{确认/拒绝}面试邀请」 | 求职者点击确认/拒绝按钮 |
| `APPROVAL_RESULT` | 审批结果 | 「{求职者姓名} 的面试审批已{通过/不通过}」 | `PATCH /approvals/:id` |
| `MARKED_NOT_SUITABLE` | 标记不合适 | 「您投递的 {职位名称} 经评估暂不合适」 | `PATCH /applications/:id/not-suitable` |
| `OFFER_SENT` | Offer 发送 | 「{公司名称} 已向您发送 Offer」 | `POST /applications/:id/offer` |
| `OFFER_RESPONDED` | Offer 确认结果 | 「{求职者姓名} 已{确认/拒绝} Offer」 | `PATCH /applications/:id/offer-respond` |
| `COMPANY_DISABLED` | 企业被禁用 | 「您的企业 {公司名称} 已被系统禁用」 | `PATCH /admin/companies/:id/status` |

### 7.2 WebSocket 事件定义

```
// 服务端 → 客户端事件
notification:new        → { id, type, title, content, relatedId }
company:disabled        → { companyId, message }    // 仅推送给该公司HR
unread:count            → { count: number }

// 客户端 → 服务端事件
notification:read       → { notificationId: string }
notification:read-all   → {}
```

### 7.3 消息中心页面设计

```
┌──────────────────────────────────────────────┐
│  消息中心              [全部已读]              │
├──────────────────────────────────────────────┤
│  ● 未读 - 粗体/蓝点标记                        │
│                                              │
│  ┌─ 2026-05-27 ──────────────────────────┐   │
│  │ ● 面试邀约 - XX公司                   │   │
│  │   邀请您参加前端工程师面试             │   │
│  │   10:30                               │   │
│  ├───────────────────────────────────────┤   │
│  │ ○ 简历被查看 - XX公司                 │   │
│  │   您投递的后端工程师简历已被查看       │   │
│  │   昨天 14:00                          │   │
│  └───────────────────────────────────────┘   │
│                                              │
│              分页 / 加载更多                   │
└──────────────────────────────────────────────┘
```

---

## 8. 文件上传方案

### 8.1 上传策略

| 场景 | 存储位置 | 访问方式 | 大小限制 | 格式限制 |
|------|---------|---------|---------|---------|
| 公司 Logo | `uploads/logos/` | 静态 URL | 2MB | jpg/png/webp |
| 用户头像 | `uploads/avatars/` | 静态 URL | 2MB | jpg/png/webp |
| 简历附件 | `uploads/resumes/` | 认证后下载 | 10MB | pdf/doc/docx |

### 8.2 静态文件服务

NestJS 中配置静态文件目录：

```typescript
// main.ts
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });
  // ...
}
```

> 生产环境建议切换至对象存储（MinIO / 阿里云 OSS），仅需修改上传模块实现，API 签名不变。

---

## 9. 权限与安全

### 9.1 权限矩阵

```
┌─────────────────────┬──────────┬──────────┬──────────┐
│      权限点         │ CANDIDATE│    HR    │   ADMIN  │
├─────────────────────┼──────────┼──────────┼──────────┤
│ 注册/登录/改密      │    ✅    │    ✅    │    ✅    │
│ 浏览企业列表(公开)   │    ✅    │    ❌    │    ✅    │
│ 投递简历            │    ✅    │    ❌    │    ❌    │
│ 管理自己的简历      │    ✅    │    ❌    │    ❌    │
│ 查看投递状态(自己)   │    ✅    │    ❌    │    ❌    │
│ 管理本公司信息      │    ❌    │    ✅    │    ✅    │
│ 管理本公司职位      │    ❌    │    ✅    │    ❌    │
│ 处理本公司投递      │    ❌    │    ✅    │    ❌    │
│ 查看所有企业        │    ❌    │    ❌    │    ✅    │
│ 禁用/启用企业       │    ❌    │    ❌    │    ✅    │
│ 禁用/启用用户       │    ❌    │    ❌    │    ✅    │
│ 查看全局数据看板    │    ❌    │    ❌    │    ✅    │
└─────────────────────┴──────────┴──────────┴──────────┘
```

### 9.2 后端权限实现（NestJS Guard 链）

```typescript
// 1. JwtAuthGuard — 验证 Token 有效性
// 2. RolesGuard — 校验角色（@Roles('HR', 'ADMIN')）
// 3. CompanyGuard — 校验 HR 是否属于本公司（HR 特有）
// 4. SelfGuard — 校验资源归属（求职者只能操作自己的数据）

// 使用示例
@Patch(':id/status')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
async toggleCompanyStatus(@Param('id') id: string, @Body() dto: UpdateCompanyStatusDto) {
  // ...
}
```

### 9.3 安全措施

| 措施 | 实现方式 |
|------|---------|
| 密码加密 | bcrypt，saltRounds=12 |
| Token 方案 | JWT，过期时间 24h（可配置），含 userId + role + companyId |
| Token 黑名单 | Redis 缓存失效 token（用户改密后使旧 token 失效） |
| 手机号加密 | 数据库存储时 AES 加密，显示时脱敏（138****8000） |
| 请求限流 | @nestjs/throttler，登录接口 5次/分钟 |
| CORS | 仅允许前端域名 |
| XSS 防护 | 富文本内容 sanitize（使用 DOMPurify 或 similar） |
| 文件上传校验 | MIME type 白名单 + 文件大小限制 + 文件名随机化 |
| 参数校验 | class-validator DTO 校验 + ValidationPipe |

---

## 10. 边缘场景实现矩阵

> 对应 spec 第 11 章，逐条给出实现方案。

| # | 场景 | 实现层 | 具体处理 |
|---|------|--------|---------|
| 1 | 公司无在招职位 | 前端 | 卡片正常展示，职位区置灰 + 「该公司暂无在招职位」文案。判断条件：`jobs.length === 0 \|\| jobs.every(j => j.status !== 'ACTIVE')` |
| 2 | 重复投递同一职位 | 后端 + 数据库 | Prisma unique 约束 `(candidateId, jobId)`。捕获 Prisma 唯一约束异常 → 返回 `40010 "您已向该职位投递过简历"`。前端也做一次校验：投递前 GET 检查是否已投递 |
| 3 | 简历未完善就投递 | 前端 + 后端 | 前端点击投递时检查 `resume.completeness >= 60`（基本+教育+工作）。未达标 → 弹窗提示 + 跳转编辑页。后端 `POST /applications` 再次校验 → 返回 `40020 "请先完善简历"` |
| 4 | 企业被禁用 | 后端（核心） | `PATCH /admin/companies/:id/status` 原子操作：① `Company.status = DISABLED` ② `Job` 批量 `status = INACTIVE` ③ `Application` 批量 `isDeleted = true` ④ 通知该公司 HR。查询端：`GET /companies` 加 `WHERE status = ACTIVE`；HR 登录后前端 GET profile 时返回 `company.status`，若为 DISABLED 则显示禁用提示页 |
| 5 | 用户被禁用 | 后端 | 登录时校验 `User.status !== DISABLED`。已登录用户的 token 在 JwtAuthGuard 中每次校验用户状态。若在会话中被禁用，下次请求返回 `403`，前端清除 token 并跳转登录页 |
| 6 | HR 越权操作 | 后端 Guard | `CompanyGuard` 校验 `req.user.companyId === resource.companyId`。前端路由守卫阻止 HR 访问求职者路由 |
| 7 | 投递后职位下架 | 后端 | 不影响已有投递记录。求职者 `GET /applications/my` 时返回所有投递（含已下架职位的）。前端投递详情页显示职位名称（快照）而非实时查询 |
| 8 | 企业被禁用时 HR 登录 | 前端 | HR 登录后前端 GET `/auth/profile` 中返回 `company: { status: 'DISABLED' }`。前端检测到后：① 不显示 HR 工作台 ② 显示全屏提示「您的企业已被系统禁用，请联系管理员」③ 仅保留修改密码和退出登录功能 |

---

## 11. 实现优先级与阶段划分

### Phase 1：基建与认证（建议 3-5 天）

| 任务 | 产出 |
|------|------|
| 初始化项目结构（monorepo） | client/ + server/ 目录，Docker Compose |
| Prisma Schema 定义 + 迁移 | 所有表创建完成 |
| 认证模块（注册/登录/修改密码） | `/auth/*` API，JWT Token |
| 前端路由 + Zustand + Axios 封装 | 路由守卫，authStore，统一请求拦截器 |
| 基础 Layout（C 端/B 端/Admin） | 导航栏 + 侧边栏 + 消息红点占位 |

### Phase 2：企业与职位（建议 3-5 天）

| 任务 | 产出 |
|------|------|
| 企业 CRUD（HR 端 + Admin 端） | 公司信息管理页面 |
| 职位 CRUD（HR 端） | 职位发布/编辑/下架，富文本编辑器 |
| 企业列表 + 详情页（C 端） | 求职者浏览企业、查看职位 |
| 企业禁用逻辑 | Admin 禁用/启用 + 级联操作 |

### Phase 3：简历与投递核心流程（建议 5-7 天）

| 任务 | 产出 |
|------|------|
| 简历 CRUD（在线结构化简历） | 简历创建/编辑/多份管理/默认简历 |
| 简历完整度校验 | 前后端校验 + 强制跳转逻辑 |
| 投递流程（C 端） | 选择简历 → 投递 → 成功提示 |
| 重复投递校验 | 前后端双重校验 |
| 投递管理（B 端） | 投递列表、筛选、标记已查看、标记不合适 |
| 投递时间线 | 状态变更历史展示 |

### Phase 4：面试、审批与 Offer（建议 5-7 天）

| 任务 | 产出 |
|------|------|
| 面试邀约（HR → 求职者） | 填写面试信息、通知求职者 |
| 面试确认/拒绝（求职者） | 站内信互动 |
| 面试反馈（HR） | 填写面试评价、标记面试通过 |
| 审批流程 | 发起审批 → 审批人通过/不通过 |
| Offer 管理 | HR 发送 Offer，求职者确认/拒绝 |

### Phase 5：消息通知与实时推送（建议 3-4 天）

| 任务 | 产出 |
|------|------|
| 站内信模块（API） | 通知 CRUD、未读计数 |
| WebSocket Gateway | 实时推送、事件分发 |
| 消息中心页面 | C 端 + B 端统一消息中心 |
| 未读红点/数字 | 全局导航栏未读指示器 |

### Phase 6：Admin 后台与收尾（建议 3-4 天）

| 任务 | 产出 |
|------|------|
| Admin 企业/用户管理 | 列表、搜索、筛选、禁用/启用 |
| 全局数据看板 | 统计数据 + 趋势图表 |
| 边缘场景集成测试 | 全边缘场景验证 |
| Lint + 类型检查 + Swagger 文档 | 代码质量 + API 文档 |

### 总计 MVP 工期：约 22-32 天（4-6 周）

---

## 12. 验收标准

### 12.1 功能验收清单

| # | 验收项 | 关联 Spec |
|---|--------|----------|
| F1 | 用户可使用手机号注册并自动登录 | 3.1 |
| F2 | 用户可使用手机号+密码登录 | 3.2 |
| F3 | 用户可修改密码 | 3.3 |
| F4 | 求职者可浏览企业列表（仅 ACTIVE 企业） | 4.2, 5.3 |
| F5 | 求职者可查看企业详情和上架中的职位 | 5.3 |
| F6 | 无在招职位的企业卡片置灰并提示 | 5.3, 11 |
| F7 | 求职者可创建/编辑多份结构化简历 | 6.1, 6.2 |
| F8 | 求职者可设置默认简历 | 6.2 |
| F9 | 简历未完善时投递被拦截并跳转编辑页 | 6.3, 11 |
| F10 | 求职者可向职位投递简历（选择简历） | 7.1 |
| F11 | 重复投递同一职位被阻止并提示 | 7.2, 11 |
| F12 | 求职者可在"我的投递"中查看状态和时间线 | 7.3, 7.4 |
| F13 | HR 可在工作台看到待处理投递等概览 | 8.1 |
| F14 | HR 可管理本公司投递（查看/筛选/状态操作） | 8.2 |
| F15 | HR 可标记简历已查看、发送面试邀约、标记不合适 | 8.2 |
| F16 | HR 可填写面试反馈并标记面试通过 | 8.4 |
| F17 | 审批人可审批通过的候选人（通过/不通过） | 8.4 |
| F18 | HR 仅在审批通过后可发送 Offer | 8.5 |
| F19 | 求职者可查看并确认/拒绝 Offer | 8.5 |
| F20 | 超级管理员可管理所有企业（创建/编辑/禁用） | 9.1 |
| F21 | 超级管理员可管理所有用户（禁用/启用） | 9.2 |
| F22 | 超级管理员可查看全局数据看板 | 9.3 |
| F23 | 企业被禁用后：对求职者不可见、职位下架、投递软删除 | 4.4, 11 |
| F24 | 企业被禁用后 HR 收到提示 | 4.4, 11 |
| F25 | 用户被禁用后无法登录 | 3.3, 11 |
| F26 | 所有通知事件通过站内信触达 | 10 |
| F27 | 消息中心支持未读/已读切换、标记已读、全部已读 | 10.3 |
| F28 | 导航栏显示未读消息红点/数字 | 10.3 |
| F29 | 投递状态变更时 HR/求职者收到实时通知推送 | 10, 非功能 |

### 12.2 非功能验收

| # | 验收项 | 标准 |
|---|--------|------|
| N1 | C 端移动端适配 | 视口 375px-1920px 无布局断裂 |
| N2 | API 响应时间 | 95% API < 300ms（不含文件上传） |
| N3 | Token 安全 | Token 24h 过期，改密后旧 token 失效 |
| N4 | 手机号脱敏 | 列表页显示 138****8000 |
| N5 | 文件上传安全 | 仅允许白名单 MIME 类型，文件大小限制生效 |

### 12.3 测试要求

| 层 | 类型 | 覆盖要求 |
|----|------|---------|
| 后端 | 单元测试 (Jest) | Service 层核心逻辑覆盖率 > 80% |
| 后端 | E2E 测试 (Supertest) | 核心流程（注册→投递→处理→Offer）端到端覆盖 |
| 前端 | 组件测试 (Testing Library) | 关键业务组件（投递操作、简历编辑） |
| 全栈 | 人工验证 | 所有边缘场景按矩阵逐条验收 |

---

> 本文档是技术实现的完整蓝图，所有 API 路径、数据库字段、组件结构、校验逻辑均以本文档为准进行开发。如有与 spec.md 不一致之处，以 spec.md 为准。

# 企业级招聘管理系统 — 原子化任务列表

> 生成依据：`spec.md` + `plan.md`
> 结构：6 Phase，TDD 强制，`[P]` 标记可并行任务
> 约定：每个任务 = 一个主要文件的创建或修改，Phase 2/3/4 内 Test 任务先于 Impl 任务

---

## Phase 1: Foundation & Skeleton

> 目标：搭建前后端项目骨架、基础配置、依赖注入、日志、环境管理。不实现任何业务功能。

### 1.1 基础设施

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T001 | `[P]` | — | 创建项目根目录 + monorepo 结构（client/ server/ 目录骨架） | `recruitment-platform/` (root) | Impl |
| T002 | `[P]` | T001 | 编写 Docker Compose (MySQL 8 + Redis 7 + App 服务) | `docker-compose.yml` | Impl |
| T003 | `[P]` | T001 | 编写后端 .env 环境变量文件 (DATABASE_URL, REDIS_URL, JWT_SECRET 等) | `server/.env` | Impl |
| T004 | `[P]` | T001 | 配置 .gitignore (node_modules, .env, uploads/, dist/) | `.gitignore` | Impl |

### 1.2 后端骨架 (NestJS)

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T005 | `[P]` | T001 | 初始化 NestJS 项目 (package.json + tsconfig + nest-cli.json) | `server/package.json` | Impl |
| T006 | `[P]` | T005 | 创建 NestJS 入口 main.ts (CORS, ValidationPipe, 静态文件, Swagger 占位) | `server/src/main.ts` | Impl |
| T007 | `[P]` | T005 | 创建根模块 AppModule（导入所有后续模块的占位） | `server/src/app.module.ts` | Impl |
| T008 | `[P]` | T005 | 创建 ConfigModule / 环境配置加载 | `server/src/common/config.module.ts` | Impl |
| T009 | `[P]` | T005 | 创建全局异常过滤器 AllExceptionsFilter (统一 `{ code, data, message }` 错误响应) | `server/src/common/filters/all-exceptions.filter.ts` | Impl |
| T010 | `[P]` | T005 | 创建全局响应拦截器 TransformInterceptor (统一成功响应 `{ code:0, data, message }`) | `server/src/common/interceptors/transform.interceptor.ts` | Impl |
| T011 | `[P]` | T005 | 创建全局 ValidationPipe 配置 (class-validator 白名单 + 错误格式化) | `server/src/common/pipes/validation.pipe.ts` | Impl |
| T012 | `[P]` | T005 | 创建常量定义文件 (ErrorCode 枚举、业务常量) | `server/src/common/constants/error-codes.ts` | Impl |
| T013 | `[P]` | T005 | 创建 Logger 日志模块 (控制台 + 文件) | `server/src/common/logger/logger.module.ts` | Impl |

### 1.3 Prisma 初始化

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T014 | `[P]` | T005 | 创建 Prisma Schema（所有表完整定义：User, Company, Job, Resume, Application, ApplicationTimeline, InterviewApproval, Notification + 枚举 + 索引） | `server/prisma/schema.prisma` | Impl |
| T015 | `[P]` | T005 | 创建 PrismaModule + PrismaService (全局单例 DB 客户端) | `server/src/common/prisma/prisma.module.ts` + `prisma.service.ts` | Impl |

### 1.4 前端骨架 (React + Vite)

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T016 | `[P]` | T001 | 初始化 Vite + React + TypeScript 项目 (package.json, vite.config.ts, tsconfig) | `client/package.json` | Impl |
| T017 | `[P]` | T016 | 配置 TailwindCSS + 全局样式 | `client/tailwind.config.js` + `client/src/index.css` | Impl |
| T018 | `[P]` | T016 | 配置 Ant Design 5 按需加载 + 主题 | `client/src/theme.ts` + `client/src/App.tsx` | Impl |
| T019 | `[P]` | T016 | 创建 Axios 实例 + 请求/响应拦截器 (Token 注入, 401 跳转) | `client/src/services/http.ts` | Impl |
| T020 | `[P]` | T016 | 创建前端 TypeScript 类型/枚举定义（UserRole, UserStatus, ApplicationStatus 等） | `client/src/types/index.ts` | Impl |
| T021 | `[P]` | T016 | 创建通用组件 ErrorBoundary | `client/src/components/common/ErrorBoundary.tsx` | Impl |
| T022 | `[P]` | T016 | 创建通用组件 Loading (Spin 封装) | `client/src/components/common/Loading.tsx` | Impl |
| T023 | `[P]` | T016 | 创建通用组件 Empty (空状态占位) | `client/src/components/common/Empty.tsx` | Impl |
| T024 | `[P]` | T016 | 创建 C 端布局组件 CandidateLayout (顶部导航 + 内容区) | `client/src/components/layout/CandidateLayout.tsx` | Impl |
| T025 | `[P]` | T016 | 创建 B 端布局组件 HRLayout (侧边栏 + 顶栏 + 内容区) | `client/src/components/layout/HRLayout.tsx` | Impl |
| T026 | `[P]` | T016 | 创建 Admin 布局组件 AdminLayout (侧边栏 + 顶栏 + 内容区) | `client/src/components/layout/AdminLayout.tsx` | Impl |
| T027 | `[P]` | T016 | 创建 React Router 骨架 (所有路由占位页面 + 404/403) | `client/src/router/index.tsx` | Impl |

---

## Phase 2: Domain Model & Domain Tests (TDD)

> 目标：领域实体、值对象、聚合、领域服务、仓储抽象。所有 Test 先于 Impl。
> 注意：本阶段的"领域实体"映射到 Prisma Schema（已在 T014 定义）以及对应的 TypeScript 领域类型与服务。

### 2.1 User 域

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T028 | `[P]` | T014 | **[TEST]** User 域 — 创建用户、密码加密验证、角色枚举、状态转换 (ACTIVE↔DISABLED)、手机号唯一约束 | `server/test/unit/user.domain.spec.ts` | Test |
| T029 | `[P]` | T028 | **[IMPL]** User 域类型 + 值对象 (Phone, Password, UserRole, UserStatus) + 工厂函数 | `server/src/modules/users/domain/user.types.ts` | Impl |
| T030 | — | T029 | **[IMPL]** IUserRepository 接口 (findById, findByPhone, save, updateStatus, findAll) | `server/src/modules/users/domain/user.repository.interface.ts` | Impl |

### 2.2 Company 域

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T031 | `[P]` | T014 | **[TEST]** Company 域 — 创建企业、名称唯一、状态转换 (ACTIVE↔DISABLED)、禁用级联规则（下架职位、软删除投递） | `server/test/unit/company.domain.spec.ts` | Test |
| T032 | `[P]` | T031 | **[IMPL]** Company 域类型 + 值对象 (CompanyStatus, CompanyName, Scale) | `server/src/modules/companies/domain/company.types.ts` | Impl |
| T033 | — | T032 | **[IMPL]** ICompanyRepository 接口 (findById, findByName, findAll, save, updateStatus) | `server/src/modules/companies/domain/company.repository.interface.ts` | Impl |

### 2.3 Job 域

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T034 | `[P]` | T014 | **[TEST]** Job 域 — 创建职位、类型枚举 (FULL_TIME/PART_TIME/INTERNSHIP)、状态转换 (ACTIVE↔INACTIVE)、公司作用域 | `server/test/unit/job.domain.spec.ts` | Test |
| T035 | `[P]` | T034 | **[IMPL]** Job 域类型 + 值对象 (JobType, JobStatus, SalaryRange) | `server/src/modules/jobs/domain/job.types.ts` | Impl |
| T036 | — | T035 | **[IMPL]** IJobRepository 接口 (findById, findByCompany, findAllActive, save, updateStatus) | `server/src/modules/jobs/domain/job.repository.interface.ts` | Impl |

### 2.4 Resume 域

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T037 | `[P]` | T014, T034 | **[TEST]** Resume 域 — 创建简历、多份管理、默认简历唯一性、简历完整度计算 (calculateCompleteness)、完善的判定标准 | `server/test/unit/resume.domain.spec.ts` | Test |
| T038 | `[P]` | T037 | **[IMPL]** Resume 域类型 + 值对象 (BasicInfo, Education, WorkExperience, Project, Skill) | `server/src/modules/resumes/domain/resume.types.ts` | Impl |
| T039 | — | T038 | **[IMPL]** IResumeRepository 接口 (findById, findByUser, findDefault, save, delete) | `server/src/modules/resumes/domain/resume.repository.interface.ts` | Impl |
| T040 | — | T037 | **[TEST]** ResumeCompletenessCalculator — 各种字段组合下的完整度计算 | `server/test/unit/resume-completeness.spec.ts` | Test |
| T041 | — | T038, T040 | **[IMPL]** ResumeCompletenessCalculator 领域服务 | `server/src/modules/resumes/domain/resume-completeness.service.ts` | Impl |

### 2.5 Application 域（核心）

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T042 | `[P]` | T014 | **[TEST]** Application 域 — 状态机 (APPLIED→VIEWED→INTERVIEW_INVITED→INTERVIEW_PASSED→OFFER_SENT→OFFER_ACCEPTED/OFFER_DECLINED)、任何阶段→NOT_SUITABLE、非法转换拒绝 | `server/test/unit/application.domain.spec.ts` | Test |
| T043 | `[P]` | T042 | **[IMPL]** Application 域类型 + 值对象 (ApplicationStatus, InterviewInfo, OfferInfo) | `server/src/modules/applications/domain/application.types.ts` | Impl |
| T044 | — | T042 | **[TEST]** ApplicationStatusMachine — 验证所有合法/非法状态转换 | `server/test/unit/application-status-machine.spec.ts` | Test |
| T045 | — | T043, T044 | **[IMPL]** ApplicationStatusMachine 领域服务 | `server/src/modules/applications/domain/application-status-machine.service.ts` | Impl |
| T046 | — | T043 | **[IMPL]** IApplicationRepository 接口 (findById, findByCandidate, findByCompany, save, updateStatus, bulkSoftDelete) | `server/src/modules/applications/domain/application.repository.interface.ts` | Impl |

### 2.6 ApplicationTimeline 域

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T047 | `[P]` | T014 | **[TEST]** ApplicationTimeline — 记录创建、状态变更追踪、时间线排序 | `server/test/unit/timeline.domain.spec.ts` | Test |
| T048 | `[P]` | T043, T047 | **[IMPL]** ApplicationTimeline 域类型 + ITimelineRepository | `server/src/modules/applications/domain/timeline.types.ts` | Impl |

### 2.7 InterviewApproval 域

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T049 | `[P]` | T014, T042 | **[TEST]** InterviewApproval 域 — 审批创建、状态 (PENDING→APPROVED/REJECTED)、同一申请仅一个活跃审批 | `server/test/unit/approval.domain.spec.ts` | Test |
| T050 | `[P]` | T049 | **[IMPL]** InterviewApproval 域类型 + 值对象 (ApprovalStatus) | `server/src/modules/approvals/domain/approval.types.ts` | Impl |
| T051 | — | T050 | **[IMPL]** IInterviewApprovalRepository 接口 | `server/src/modules/approvals/domain/approval.repository.interface.ts` | Impl |

### 2.8 Notification 域

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T052 | `[P]` | T014 | **[TEST]** Notification 域 — 通知创建、类型枚举 (9 种事件)、已读/未读状态 | `server/test/unit/notification.domain.spec.ts` | Test |
| T053 | `[P]` | T052 | **[IMPL]** Notification 域类型 + 值对象 (NotificationType) | `server/src/modules/notifications/domain/notification.types.ts` | Impl |
| T054 | — | T053 | **[IMPL]** INotificationRepository 接口 (findByReceiver, countUnread, save, markRead, markAllRead) | `server/src/modules/notifications/domain/notification.repository.interface.ts` | Impl |

### 2.9 CompanyDisable 聚合服务

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T055 | — | T031, T034, T042 | **[TEST]** CompanyDisableService — 禁用企业 → 下架所有职位 → 软删除所有投递 → 发送通知给该公司 HR | `server/test/unit/company-disable.spec.ts` | Test |
| T056 | — | T032, T035, T043, T053, T055 | **[IMPL]** CompanyDisableService (注入 Company/Job/Application/Notification 仓储, 使用 Prisma 事务) | `server/src/modules/companies/domain/company-disable.service.ts` | Impl |

---

## Phase 3: Application Use Cases & Application Tests (TDD)

> 目标：应用服务 / Use Case、输入输出模型、业务编排、事务边界抽象。所有 Test 先于 Impl。

### 3.1 AuthUseCase

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T057 | `[P]` | T029, T030 | **[TEST]** AuthUseCase — 注册(重复手机号→400)、登录(密码错误→401、被禁用→403)、修改密码、Token 签发 | `server/test/unit/auth.use-case.spec.ts` | Test |
| T058 | — | T029, T030, T057 | **[IMPL]** AuthUseCase (register, login, changePassword, getProfile) + Auth DTO | `server/src/modules/auth/application/auth.use-case.ts` | Impl |

### 3.2 UserUseCase

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T059 | `[P]` | T029, T030 | **[TEST]** UserUseCase — 获取用户信息、用户列表（分页+筛选）、禁用/启用用户 | `server/test/unit/user.use-case.spec.ts` | Test |
| T060 | — | T029, T030, T059 | **[IMPL]** UserUseCase + UserDTO | `server/src/modules/users/application/user.use-case.ts` | Impl |

### 3.3 CompanyUseCase

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T061 | `[P]` | T032, T033 | **[TEST]** CompanyUseCase — 创建(重复名称→400)、编辑、列表(仅 ACTIVE)、详情、HR 查看本公司 | `server/test/unit/company.use-case.spec.ts` | Test |
| T062 | — | T032, T033, T056, T061 | **[IMPL]** CompanyUseCase + CompanyDTO | `server/src/modules/companies/application/company.use-case.ts` | Impl |

### 3.4 JobUseCase

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T063 | `[P]` | T035, T036 | **[TEST]** JobUseCase — 创建、编辑、上下架、公司作用域校验（HR 只能操作本公司职位）、已下架职位不影响已有投递 | `server/test/unit/job.use-case.spec.ts` | Test |
| T064 | — | T035, T036, T063 | **[IMPL]** JobUseCase + JobDTO | `server/src/modules/jobs/application/job.use-case.ts` | Impl |

### 3.5 ResumeUseCase

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T065 | `[P]` | T038, T039, T041 | **[TEST]** ResumeUseCase — 创建、编辑、删除、设置默认（旧默认取消）、上传附件、完整度自动重新计算 | `server/test/unit/resume.use-case.spec.ts` | Test |
| T066 | — | T038, T039, T041, T065 | **[IMPL]** ResumeUseCase + ResumeDTO | `server/src/modules/resumes/application/resume.use-case.ts` | Impl |

### 3.6 ApplicationUseCase (核心)

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T067 | `[P]` | T043, T045, T046, T048 | **[TEST]** ApplicationUseCase — 投递提交(校验: 简历完善、职位上架、公司 ACTIVE、非重复投递) → 创建 Application+Timeline+通知HR；标记已查看(仅 HR 本公司)；标记不合适(通知求职者)；面试邀约；面试反馈+标记通过；发送 Offer(需审批通过)；求职者确认/拒绝 Offer | `server/test/unit/application.use-case.spec.ts` | Test |
| T068 | — | T043, T045, T046, T048, T053, T054, T067 | **[IMPL]** ApplicationUseCase (全部 11 个方法) | `server/src/modules/applications/application/application.use-case.ts` | Impl |

### 3.7 ApprovalUseCase

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T069 | `[P]` | T050, T051 | **[TEST]** ApprovalUseCase — 发起审批（HR 标记面试通过时触发）、审批列表(PENDING)、审批通过/不通过（通过→可发 Offer，不通过→状态标记 NOT_SUITABLE） | `server/test/unit/approval.use-case.spec.ts` | Test |
| T070 | — | T050, T051, T043, T046, T069 | **[IMPL]** ApprovalUseCase + ApprovalDTO | `server/src/modules/approvals/application/approval.use-case.ts` | Impl |

### 3.8 NotificationUseCase

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T071 | `[P]` | T053, T054 | **[TEST]** NotificationUseCase — 发送通知、分页列表、未读计数、标记已读、全部已读 | `server/test/unit/notification.use-case.spec.ts` | Test |
| T072 | — | T053, T054, T071 | **[IMPL]** NotificationUseCase + NotificationDTO | `server/src/modules/notifications/application/notification.use-case.ts` | Impl |

### 3.9 FileUploadUseCase

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T073 | `[P]` | T005 | **[TEST]** FileUploadUseCase — MIME 白名单校验 (jpg/png/webp/pdf/doc/docx)、大小限制 (2MB/10MB)、文件名安全（UUID 重命名） | `server/test/unit/upload.use-case.spec.ts` | Test |
| T074 | — | T073 | **[IMPL]** FileUploadUseCase + Multer 配置 | `server/src/modules/upload/application/upload.use-case.ts` | Impl |

### 3.10 AdminUseCase

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T075 | `[P]` | T029, T030, T032, T033 | **[TEST]** AdminUseCase — 企业列表(含已禁用)+搜索+分页、用户列表(含禁用)+角色筛选、全局统计数据(注册用户/企业/职位/投递各维度) | `server/test/unit/admin.use-case.spec.ts` | Test |
| T076 | — | T029, T030, T032, T033, T075 | **[IMPL]** AdminUseCase + AdminDTO | `server/src/modules/admin/application/admin.use-case.ts` | Impl |

---

## Phase 4: API Contracts & Web API (TDD)

> 目标：API DTO、错误响应模型、Controller、请求校验、Result 到 HTTP 响应映射、Guard。接口测试先于 Controller 实现。

### 4.1 通用基础设施 (API layer)

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T077 | — | T009 | **[IMPL]** 统一错误码 ErrorCode 枚举 (40001=手机号已注册, 40010=重复投递, 40020=简历未完善, 40101=未登录, 40301=账号禁用, 40302=无权操作等) | `server/src/common/constants/error-codes.ts` | Impl |
| T078 | — | T009, T010 | **[IMPL]** ApiException 类 (继承 HttpException, 携带 errorCode) | `server/src/common/filters/api-exception.ts` | Impl |
| T079 | — | T012 | **[IMPL]** 分页响应类型 PaginatedResult<T> | `server/src/common/types/pagination.ts` | Impl |

### 4.2 Guards & Decorators

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T080 | `[P]` | T058 | **[IMPL]** JwtAuthGuard (验证 Token、注入 user 到 request) | `server/src/common/guards/jwt-auth.guard.ts` | Impl |
| T081 | `[P]` | T012 | **[IMPL]** RolesGuard + @Roles() 装饰器 (校验 `user.role`) | `server/src/common/guards/roles.guard.ts` + `server/src/common/decorators/roles.decorator.ts` | Impl |
| T082 | `[P]` | T012 | **[IMPL]** @CurrentUser() 参数装饰器 | `server/src/common/decorators/current-user.decorator.ts` | Impl |
| T083 | `[P]` | T012 | **[IMPL]** CompanyGuard (校验 HR 请求的资源属于本公司) | `server/src/common/guards/company.guard.ts` | Impl |

### 4.3 AuthController

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T084 | `[P]` | T058, T077 | **[TEST]** AuthController E2E — POST /auth/register(成功/重复手机号)、POST /auth/login(成功/密码错误/禁用)、POST /auth/change-password、GET /auth/profile | `server/test/e2e/auth.e2e-spec.ts` | Test |
| T085 | — | T058, T084 | **[IMPL]** AuthController (register, login, changePassword, getProfile) + DTO (RegisterDto, LoginDto, ChangePasswordDto) | `server/src/modules/auth/auth.controller.ts` + `auth.module.ts` + `dto/*` | Impl |

### 4.4 CompaniesController

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T086 | `[P]` | T062, T077, T080, T081, T082 | **[TEST]** CompaniesController E2E — GET /companies(仅ACTIVE)、GET /companies/:id、GET /companies/:id/jobs、PUT /companies/:id(HR本公司)、GET /companies/my | `server/test/e2e/companies.e2e-spec.ts` | Test |
| T087 | — | T062, T086 | **[IMPL]** CompaniesController + DTO | `server/src/modules/companies/companies.controller.ts` + `companies.module.ts` + `dto/*` | Impl |

### 4.5 JobsController

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T088 | `[P]` | T064, T077, T080, T081, T082, T083 | **[TEST]** JobsController E2E — POST /jobs(HR)、PUT /jobs/:id、PATCH /jobs/:id/status、DELETE /jobs/:id、GET /jobs/my、GET /jobs/:id | `server/test/e2e/jobs.e2e-spec.ts` | Test |
| T089 | — | T064, T088 | **[IMPL]** JobsController + DTO | `server/src/modules/jobs/jobs.controller.ts` + `jobs.module.ts` + `dto/*` | Impl |

### 4.6 ResumesController

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T090 | `[P]` | T066, T077, T080, T082 | **[TEST]** ResumesController E2E — CRUD、PATCH /resumes/:id/default(设置默认)、POST /resumes/:id/attachment(上传) | `server/test/e2e/resumes.e2e-spec.ts` | Test |
| T091 | — | T066, T090 | **[IMPL]** ResumesController + DTO | `server/src/modules/resumes/resumes.controller.ts` + `resumes.module.ts` + `dto/*` | Impl |

### 4.7 ApplicationsController (核心)

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T092 | `[P]` | T068, T077, T080, T082, T083 | **[TEST]** ApplicationsController E2E — 完整投递流程: POST /applications(投递→成功/重复/简历不完善/职位已下架)、GET /applications/my、GET /applications/company(HR筛选)、PATCH view/not-suitable、POST interview、PATCH interview-result、POST offer、PATCH offer-respond | `server/test/e2e/applications.e2e-spec.ts` | Test |
| T093 | — | T068, T092 | **[IMPL]** ApplicationsController + DTO | `server/src/modules/applications/applications.controller.ts` + `applications.module.ts` + `dto/*` | Impl |

### 4.8 ApprovalsController

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T094 | `[P]` | T070, T077, T080, T081, T082 | **[TEST]** ApprovalsController E2E — POST /approvals(发起审批)、GET /approvals/pending、PATCH /approvals/:id(通过/不通过) | `server/test/e2e/approvals.e2e-spec.ts` | Test |
| T095 | — | T070, T094 | **[IMPL]** ApprovalsController + DTO | `server/src/modules/approvals/approvals.controller.ts` + `approvals.module.ts` + `dto/*` | Impl |

### 4.9 OffersController

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T096 | `[P]` | T068, T077, T080, T082 | **[TEST]** OffersController E2E — GET /offers/my(求职者列表)、PATCH /offers/:id/respond(确认/拒绝) | `server/test/e2e/offers.e2e-spec.ts` | Test |
| T097 | — | T068, T096 | **[IMPL]** OffersController + DTO | `server/src/modules/offers/offers.controller.ts` + `offers.module.ts` + `dto/*` | Impl |

### 4.10 NotificationsController

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T098 | `[P]` | T072, T077, T080, T082 | **[TEST]** NotificationsController E2E — GET /notifications(分页)、GET /notifications/unread-count、PATCH /:id/read、PATCH /read-all | `server/test/e2e/notifications.e2e-spec.ts` | Test |
| T099 | — | T072, T098 | **[IMPL]** NotificationsController + DTO | `server/src/modules/notifications/notifications.controller.ts` + `notifications.module.ts` + `dto/*` | Impl |

### 4.11 AdminController

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T100 | `[P]` | T076, T077, T080, T081 | **[TEST]** AdminController E2E — GET /admin/companies(含已禁用)、POST /admin/companies、PUT /:id、PATCH /:id/status(禁用→级联)、GET /admin/users、PATCH /users/:id/status、GET /admin/stats | `server/test/e2e/admin.e2e-spec.ts` | Test |
| T101 | — | T076, T100 | **[IMPL]** AdminController + DTO | `server/src/modules/admin/admin.controller.ts` + `admin.module.ts` + `dto/*` | Impl |

### 4.12 FileUploadController

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T102 | `[P]` | T074, T077, T080 | **[TEST]** FileUploadController E2E — POST /upload/image、POST /upload/attachment (成功/类型错误/超大小) | `server/test/e2e/upload.e2e-spec.ts` | Test |
| T103 | — | T074, T102 | **[IMPL]** FileUploadController + Multer 配置 + 静态文件服务 | `server/src/modules/upload/upload.controller.ts` + `upload.module.ts` | Impl |

### 4.13 WebSocket Gateway

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T104 | `[P]` | T072, T080 | **[TEST]** NotificationGateway — 连接认证、事件推送 (notification:new, unread:count, company:disabled) | `server/test/e2e/notification-gateway.e2e-spec.ts` | Test |
| T105 | — | T104 | **[IMPL]** NotificationGateway (Socket.io, JWT 认证, 房间管理按 userId, 事件 emit) | `server/src/gateway/notification.gateway.ts` | Impl |

### 4.14 Swagger

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T106 | — | T006 | **[IMPL]** Swagger 文档配置 (OpenAPI, Bearer Auth, 分组 Tags) | `server/src/main.ts` (修改) | Impl |

---

## Phase 5: Infrastructure & Integration

> 目标：仓储实现、数据库映射、外部服务适配、认证落地、配置实现、集成测试支撑。

### 5.1 仓储实现 (Prisma)

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T107 | `[P]` | T015, T030 | **[IMPL]** PrismaUserRepository (实现 IUserRepository) | `server/src/modules/users/infrastructure/prisma-user.repository.ts` | Impl |
| T108 | `[P]` | T015, T033 | **[IMPL]** PrismaCompanyRepository | `server/src/modules/companies/infrastructure/prisma-company.repository.ts` | Impl |
| T109 | `[P]` | T015, T036 | **[IMPL]** PrismaJobRepository | `server/src/modules/jobs/infrastructure/prisma-job.repository.ts` | Impl |
| T110 | `[P]` | T015, T039 | **[IMPL]** PrismaResumeRepository | `server/src/modules/resumes/infrastructure/prisma-resume.repository.ts` | Impl |
| T111 | `[P]` | T015, T046 | **[IMPL]** PrismaApplicationRepository (包括事务性批量操作) | `server/src/modules/applications/infrastructure/prisma-application.repository.ts` | Impl |
| T112 | `[P]` | T015, T048 | **[IMPL]** PrismaTimelineRepository | `server/src/modules/applications/infrastructure/prisma-timeline.repository.ts` | Impl |
| T113 | `[P]` | T015, T051 | **[IMPL]** PrismaInterviewApprovalRepository | `server/src/modules/approvals/infrastructure/prisma-approval.repository.ts` | Impl |
| T114 | `[P]` | T015, T054 | **[IMPL]** PrismaNotificationRepository | `server/src/modules/notifications/infrastructure/prisma-notification.repository.ts` | Impl |

### 5.2 认证基础设施

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T115 | `[P]` | T005 | **[IMPL]** JwtStrategy (@nestjs/jwt 配置, 从 Token 中提取 userId/role/companyId) | `server/src/modules/auth/strategies/jwt.strategy.ts` | Impl |
| T116 | `[P]` | T015, T080 | **[IMPL]** AuthModule 完整装配 (JwtModule, JwtStrategy, AuthService 注入) | `server/src/modules/auth/auth.module.ts` | Impl |
| T117 | `[P]` | T005 | **[IMPL]** RedisModule (ioredis, 封装 Token 黑名单操作) | `server/src/common/redis/redis.module.ts` | Impl |

### 5.3 文件上传基础设施

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T118 | `[P]` | T005 | **[IMPL]** Multer 配置 (文件大小限制、MIME 白名单、UUID 重命名存储) | `server/src/modules/upload/multer.config.ts` | Impl |
| T119 | `[P]` | T006 | **[IMPL]** 静态文件服务配置 (uploads/ 目录暴露为 /uploads/ URL) | `server/src/main.ts` (修改) | Impl |

### 5.4 数据库 + 种子数据

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T120 | — | T014 | **[IMPL]** Prisma 初始迁移 (npx prisma migrate dev) | `server/prisma/migrations/` | Impl |
| T121 | `[P]` | T120 | **[IMPL]** Seed 脚本（创建 ADMIN 账号、示例企业、示例职位、示例用户、示例投递数据） | `server/prisma/seed.ts` | Impl |

### 5.5 集成测试支撑

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T122 | `[P]` | T015 | **[IMPL]** TestModule (内存 SQLite 或独立测试 DB 的 PrismaModule + 测试基类) | `server/test/test-module.ts` | Impl |
| T123 | `[P]` | T122 | **[IMPL]** E2E 测试基类 (TestAppFactory: 创建 NestJS 测试应用, 初始化 DB, 生成 Token) | `server/test/test-utils.ts` | Impl |

---

## Phase 6: Frontend UI & Interaction

> 目标：路由、页面、组件、布局、API Service、表单处理、页面状态、鉴权态、联调。

### 6.1 前端基础设施

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T124 | `[P]` | T019 | **[IMPL]** API Service 层 — authApi (register, login, changePassword, getProfile) | `client/src/services/auth.ts` | Impl |
| T125 | `[P]` | T019 | **[IMPL]** API Service 层 — companiesApi | `client/src/services/companies.ts` | Impl |
| T126 | `[P]` | T019 | **[IMPL]** API Service 层 — jobsApi | `client/src/services/jobs.ts` | Impl |
| T127 | `[P]` | T019 | **[IMPL]** API Service 层 — resumesApi | `client/src/services/resumes.ts` | Impl |
| T128 | `[P]` | T019 | **[IMPL]** API Service 层 — applicationsApi | `client/src/services/applications.ts` | Impl |
| T129 | `[P]` | T019 | **[IMPL]** API Service 层 — notificationsApi | `client/src/services/notifications.ts` | Impl |
| T130 | `[P]` | T019 | **[IMPL]** API Service 层 — adminApi | `client/src/services/admin.ts` | Impl |
| T131 | `[P]` | T019 | **[IMPL]** API Service 层 — uploadApi | `client/src/services/upload.ts` | Impl |

### 6.2 Zustand Stores

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T132 | `[P]` | T124 | **[IMPL]** authStore (login, register, logout, fetchProfile, 持久化 Token 到 localStorage, isAuthenticated 计算属性) | `client/src/stores/authStore.ts` | Impl |
| T133 | `[P]` | T129 | **[IMPL]** notificationStore (unreadCount, fetchUnreadCount, markAsRead, markAllRead, 轮询定时器) | `client/src/stores/notificationStore.ts` | Impl |
| T134 | `[P]` | T128 | **[IMPL]** applicationStore (applications[], total, filters, fetchApplications, updateStatus) | `client/src/stores/applicationStore.ts` | Impl |

### 6.3 React Router & Guards

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T135 | — | T024, T025, T026, T027, T132 | **[IMPL]** AuthGuard (高阶组件: 检查 Token + 角色 + 公司ID + 禁用状态, 按条件跳转 /login /403 / 禁用提示页) | `client/src/router/AuthGuard.tsx` | Impl |
| T136 | — | T135 | **[IMPL]** 完整路由配置 (三端所有路由挂载 AuthGuard + Layout) | `client/src/router/index.tsx` (修改) | Impl |

### 6.4 自定义 Hooks

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T137 | `[P]` | T132 | **[IMPL]** useAuth hook (封装 authStore, 提供便捷方法) | `client/src/hooks/useAuth.ts` | Impl |
| T138 | `[P]` | T133 | **[IMPL]** useNotification hook (封装 notificationStore, 轮询启动/停止) | `client/src/hooks/useNotification.ts` | Impl |
| T139 | `[P]` | T105 | **[IMPL]** useWebSocket hook (Socket.io 客户端连接/断开/重连, token 认证, 事件监听 notification:new / company:disabled) | `client/src/hooks/useWebSocket.ts` | Impl |

### 6.5 业务组件

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T140 | `[P]` | T127 | **[IMPL]** ResumeCard 组件 (简历摘要卡片, 含完整度进度条) | `client/src/components/business/ResumeCard.tsx` | Impl |
| T141 | `[P]` | T020 | **[IMPL]** JobCard 组件 (职位卡片, 含薪资/类型/地点) | `client/src/components/business/JobCard.tsx` | Impl |
| T142 | `[P]` | T020 | **[IMPL]** CompanyCard 组件 (企业卡片, 含在招职位数/置灰逻辑) | `client/src/components/business/CompanyCard.tsx` | Impl |
| T143 | `[P]` | T128 | **[IMPL]** ApplicationTimeline 组件 (垂直时间线, 按状态着色, 当前状态高亮) | `client/src/components/business/ApplicationTimeline.tsx` | Impl |
| T144 | `[P]` | T127, T128 | **[IMPL]** ResumeSelector 弹窗 (投递时选择简历, 含默认简历预选中) | `client/src/components/business/ResumeSelector.tsx` | Impl |
| T145 | `[P]` | T020 | **[IMPL]** InterviewForm 弹窗 (HR 填写面试信息: 时间/地点/面试官/备注) | `client/src/components/business/InterviewForm.tsx` | Impl |
| T146 | `[P]` | T020 | **[IMPL]** OfferForm 弹窗 (HR 填写 Offer: 薪资/入职时间/福利) | `client/src/components/business/OfferForm.tsx` | Impl |
| T147 | `[P]` | T133 | **[IMPL]** NotificationBadge 组件 (导航栏未读数红点/数字, 点击跳转消息中心) | `client/src/components/common/NotificationBadge.tsx` | Impl |

### 6.6 C 端页面 — 认证

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T148 | `[P]` | T132 | **[IMPL]** 登录页 (手机号+密码表单, 禁用账号提示, 登录后按角色跳转不同首页) | `client/src/pages/candidate/login/index.tsx` | Impl |
| T149 | `[P]` | T132 | **[IMPL]** 注册页 (手机号+密码+角色选择→注册即登录) | `client/src/pages/candidate/register/index.tsx` | Impl |

### 6.7 C 端页面 — 企业与职位浏览

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T150 | `[P]` | T125, T142 | **[IMPL]** 企业列表页 (搜索框 + 企业卡片网格 + 空状态/加载态) | `client/src/pages/candidate/companies/index.tsx` | Impl |
| T151 | `[P]` | T125, T126, T141 | **[IMPL]** 企业详情页 (企业信息 + 职位列表 + 无在招职位置灰提示) | `client/src/pages/candidate/company-detail/index.tsx` | Impl |

### 6.8 C 端页面 — 简历管理

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T152 | `[P]` | T127, T140 | **[IMPL]** 简历列表页 (多份简历卡片 + 设置默认 + 创建按钮) | `client/src/pages/candidate/resume/index.tsx` | Impl |
| T153 | `[P]` | T127 | **[IMPL]** 创建简历页 (多步骤表单: 基本信息→求职意向→教育经历→工作经历→项目经验→技能标签→附件上传) | `client/src/pages/candidate/resume/create.tsx` | Impl |
| T154 | `[P]` | T127 | **[IMPL]** 编辑简历页 (同创建页结构, 预填数据) | `client/src/pages/candidate/resume/edit.tsx` | Impl |

### 6.9 C 端页面 — 投递与 Offer

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T155 | `[P]` | T128, T144 | **[IMPL]** 投递弹窗交互流程 (点击投递 → 简历选择弹窗 → 确认 POST → Toast/跳转) + 嵌入企业详情页 | `client/src/pages/candidate/company-detail/apply-flow.tsx` | Impl |
| T156 | `[P]` | T128, T143 | **[IMPL]** 我的投递列表页 (状态标签 + 筛选 + 分页) | `client/src/pages/candidate/applications/index.tsx` | Impl |
| T157 | `[P]` | T128, T143 | **[IMPL]** 投递详情页 (公司/职位信息 + 时间线 + 面试信息 + 确认/拒绝按钮) | `client/src/pages/candidate/applications/detail.tsx` | Impl |
| T158 | `[P]` | T128 | **[IMPL]** 我的 Offer 页 (Offer 列表 + 确认/拒绝操作) | `client/src/pages/candidate/offers/index.tsx` | Impl |

### 6.10 C 端页面 — 消息 & 设置

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T159 | `[P]` | T129 | **[IMPL]** 消息中心页 (按日期分组、未读标记、标记已读、全部已读) | `client/src/pages/candidate/messages/index.tsx` | Impl |
| T160 | `[P]` | T132 | **[IMPL]** 修改密码页 | `client/src/pages/shared/change-password.tsx` | Impl |

### 6.11 B 端页面 — HR

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T161 | `[P]` | T128 | **[IMPL]** HR 工作台概览页 (待处理投递数 / 今日新增 / 各职位投递统计 / 快捷入口) | `client/src/pages/hr/dashboard/index.tsx` | Impl |
| T162 | `[P]` | T125 | **[IMPL]** 公司信息管理页 (查看 + 编辑表单 + Logo 上传) | `client/src/pages/hr/company/index.tsx` | Impl |
| T163 | `[P]` | T126 | **[IMPL]** 职位管理列表页 (表格 + 搜索/筛选 + 上架/下架切换) | `client/src/pages/hr/jobs/index.tsx` | Impl |
| T164 | `[P]` | T126 | **[IMPL]** 发布职位页 (完整表单含富文本编辑器) | `client/src/pages/hr/jobs/create.tsx` | Impl |
| T165 | `[P]` | T126 | **[IMPL]** 编辑职位页 (预填 + 更新) | `client/src/pages/hr/jobs/edit.tsx` | Impl |
| T166 | `[P]` | T128 | **[IMPL]** 投递管理列表页 (表格 + 多条件筛选 + 状态操作按钮) | `client/src/pages/hr/applications/index.tsx` | Impl |
| T167 | `[P]` | T128, T145, T146 | **[IMPL]** 投递处理详情页 (简历查看 + 状态操作: 标记已查看/邀约面试/标记不合适/面试反馈/发起审批/发送 Offer) | `client/src/pages/hr/applications/detail.tsx` | Impl |
| T168 | `[P]` | T128 | **[IMPL]** 面试管理页 (已邀约面试列表) | `client/src/pages/hr/interviews/index.tsx` | Impl |
| T169 | `[P]` | T128 | **[IMPL]** 审批管理页 (待审批列表 + 通过/拒绝) | `client/src/pages/hr/approvals/index.tsx` | Impl |
| T170 | `[P]` | T128 | **[IMPL]** Offer 管理页 (已发送/已确认/已拒绝) | `client/src/pages/hr/offers/index.tsx` | Impl |

### 6.12 Admin 页面

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T171 | `[P]` | T130 | **[IMPL]** 全局数据看板页 (统计卡片 + 趋势图表) | `client/src/pages/admin/dashboard/index.tsx` | Impl |
| T172 | `[P]` | T130 | **[IMPL]** 企业管理列表页 (表格 + 搜索 + 禁用/启用切换) | `client/src/pages/admin/companies/index.tsx` | Impl |
| T173 | `[P]` | T130 | **[IMPL]** 创建/编辑企业页 | `client/src/pages/admin/companies/create.tsx` + `edit.tsx` | Impl |
| T174 | `[P]` | T130 | **[IMPL]** 用户管理列表页 (表格 + 角色筛选 + 禁用/启用) | `client/src/pages/admin/users/index.tsx` | Impl |

### 6.13 边缘场景 UI

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T175 | `[P]` | T024, T132 | **[IMPL]** 企业被禁用提示页 (HR 登录后检测 company.status === DISABLED → 全屏提示, 仅保留改密/退出) | `client/src/pages/hr/company-disabled.tsx` | Impl |
| T176 | `[P]` | T132 | **[IMPL]** 403 无权限页 | `client/src/pages/shared/Forbidden.tsx` | Impl |
| T177 | `[P]` | T132 | **[IMPL]** 404 页面不存在页 | `client/src/pages/shared/NotFound.tsx` | Impl |

### 6.14 WebSocket 前端集成

| ID | [P] | Deps | 描述 | 文件 | 类型 |
|----|-----|------|------|------|------|
| T178 | — | T139, T133 | **[IMPL]** WebSocket 全局监听: notification:new→更新 unreadCount+Toast; company:disabled→弹窗跳转禁用提示页 | `client/src/hooks/useWebSocketEvents.ts` | Impl |

---

## 任务统计

| Phase | 描述 | Test 任务 | Impl 任务 | 合计 |
|-------|------|-----------|-----------|------|
| 1 | Foundation & Skeleton | 0 | 27 | **27** |
| 2 | Domain Model & Domain Tests (TDD) | 11 | 18 | **29** |
| 3 | Application Use Cases & Application Tests (TDD) | 10 | 10 | **20** |
| 4 | API Contracts & Web API (TDD) | 11 | 18 | **29** |
| 5 | Infrastructure & Integration | 0 | 17 | **17** |
| 6 | Frontend UI & Interaction | 0 | 56 | **56** |
| **总计** | | **32** | **146** | **178** |

### 关键依赖路径

```
Phase 1 ──────────────────────────────────────────┐
    │                                              │
    ▼                                              │
Phase 2 (Domain) ────► Phase 3 (Use Cases) ────► Phase 4 (API)
    │                                              │
    └──────────────────► Phase 5 (Infra) ──────────┘
                                                    │
                                                    ▼
                                              Phase 6 (Frontend)
```

### 并行执行策略

- **Phase 1**：T001-T027 绝大多数标记 `[P]`，前后端可同时搭建
- **Phase 2**：User/Company/Job/Resume/Application/Approval/Notification 七个域的 Test+Impl 可并行 (T028-T054 独立)
- **Phase 3**：各 UseCase 的 Test+Impl 可并行 (T057-T076 独立)
- **Phase 4**：各 Controller 的 E2E Test+Impl 可并行 (T084-T105 独立)
- **Phase 5**：仓库实现 (T107-T114) 可并行
- **Phase 6**：前端各页面可并行 (T148-T177)

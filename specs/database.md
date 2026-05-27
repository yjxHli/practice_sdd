# 数据库设计文档 — `project_db`

> **数据库**: `project_db`  
> **数据库类型**: MySQL 8.0+  
> **字符集**: `utf8mb4` / `utf8mb4_unicode_ci`  
> **项目**: 智能招聘平台 (Recruitment Platform)

---

## 目录

1. [数据库创建](#1-数据库创建)
2. [表结构总览](#2-表结构总览)
3. [表定义与测试用例](#3-表定义与测试用例)
   - [3.1 companies — 公司表](#31-companies--公司表)
   - [3.2 users — 用户表](#32-users--用户表)
   - [3.3 jobs — 职位表](#33-jobs--职位表)
   - [3.4 resumes — 简历表](#34-resumes--简历表)
   - [3.5 applications — 投递申请表](#35-applications--投递申请表)
   - [3.6 application_timelines — 投递状态变更记录表](#36-application_timelines--投递状态变更记录表)
   - [3.7 interview_approvals — 面试审批表](#37-interview_approvals--面试审批表)
   - [3.8 notifications — 通知消息表](#38-notifications--通知消息表)
4. [ER 关系概览](#4-er-关系概览)
5. [索引策略](#5-索引策略)

---

## 1. 数据库创建

```sql
CREATE DATABASE IF NOT EXISTS project_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE project_db;
```

---

## 2. 表结构总览

| # | 表名 | 业务含义 | 核心字段数 | 关联表 |
|---|------|---------|-----------|--------|
| 1 | `companies` | 公司/企业 | 9 | users, jobs, applications |
| 2 | `users` | 用户（管理员/HR/求职者） | 10 | companies, resumes, applications, notifications |
| 3 | `jobs` | 职位发布 | 13 | companies, applications |
| 4 | `resumes` | 求职者简历 | 11 | users, applications |
| 5 | `applications` | 投递申请（核心业务表） | 17 | users, jobs, companies, resumes, timelines, approvals |
| 6 | `application_timelines` | 投递状态变更流水 | 6 | applications |
| 7 | `interview_approvals` | 面试审批 | 6 | applications |
| 8 | `notifications` | 通知消息 | 7 | users |

---

## 3. 表定义与测试用例

---

### 3.1 companies — 公司表

存储企业/招聘方的基本信息。

```sql
CREATE TABLE companies (
  id          VARCHAR(36)  NOT NULL PRIMARY KEY COMMENT 'UUID 主键',
  name        VARCHAR(100) NOT NULL COMMENT '公司全称',
  logo        VARCHAR(500) NULL     COMMENT 'Logo 图片 URL',
  description TEXT         NULL     COMMENT '公司简介',
  scale       VARCHAR(50)  NULL     COMMENT '公司规模（LESS_THAN_50 / 50_TO_200 / 200_TO_1000 / MORE_THAN_1000）',
  industry    VARCHAR(100) NULL     COMMENT '所属行业',
  address     VARCHAR(255) NULL     COMMENT '公司地址',
  website     VARCHAR(255) NULL     COMMENT '公司官网',
  status      ENUM('ACTIVE', 'DISABLED') NOT NULL DEFAULT 'ACTIVE' COMMENT '状态：ACTIVE-正常, DISABLED-已禁用',

  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

  UNIQUE INDEX uk_name (name),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='公司表';
```

#### 测试用例

```sql
-- 用例 1: 插入两家正常状态的公司
INSERT INTO companies (id, name, description, scale, industry, address, website, status) VALUES
('comp-001', '字节跳动', '全球领先的互联网科技公司', 'MORE_THAN_1000', '互联网', '北京市海淀区', 'https://bytedance.com', 'ACTIVE'),
('comp-002', '阿里巴巴', '中国最大的电商平台', 'MORE_THAN_1000', '电商', '杭州市余杭区', 'https://alibaba.com', 'ACTIVE');
-- 期望结果: 2 行受影响

-- 用例 2: 插入同名公司应失败（唯一约束）
INSERT INTO companies (id, name, description, scale, status) VALUES
('comp-003', '字节跳动', '重复名称', '50_TO_200', 'ACTIVE');
-- 期望结果: 1062 - Duplicate entry '字节跳动' for key 'companies.uk_name'

-- 用例 3: 查询所有 ACTIVE 状态的公司，按名称排序
SELECT id, name, industry, scale, status
FROM companies
WHERE status = 'ACTIVE'
ORDER BY name ASC;
-- 期望结果: 阿里巴巴, 字节跳动 (按拼音排序)

-- 用例 4: 将指定公司状态改为 DISABLED
UPDATE companies
SET status = 'DISABLED'
WHERE id = 'comp-002';
SELECT id, name, status FROM companies WHERE id = 'comp-002';
-- 期望结果: comp-002 | 阿里巴巴 | DISABLED

-- 用例 5: 统计各行业的公司数量
SELECT industry, COUNT(*) AS company_count
FROM companies
WHERE status = 'ACTIVE'
GROUP BY industry
ORDER BY company_count DESC;
-- 期望结果: 互联网 1, 电商 0（阿里巴巴已禁用）
```

---

### 3.2 users — 用户表

存储系统所有用户（求职者 CANDIDATE、招聘方 HR、管理员 ADMIN）。

```sql
CREATE TABLE users (
  id          VARCHAR(36)  NOT NULL PRIMARY KEY COMMENT 'UUID 主键',
  phone       VARCHAR(20)  NOT NULL COMMENT '手机号（唯一登录凭证）',
  password    VARCHAR(255) NOT NULL COMMENT '密码（bcrypt 哈希）',
  name        VARCHAR(100) NULL     COMMENT '用户姓名',
  role        ENUM('CANDIDATE', 'HR', 'ADMIN') NOT NULL DEFAULT 'CANDIDATE' COMMENT '角色：CANDIDATE-求职者, HR-招聘HR, ADMIN-管理员',
  status      ENUM('ACTIVE', 'DISABLED') NOT NULL DEFAULT 'ACTIVE' COMMENT '状态：ACTIVE-正常, DISABLED-已禁用',
  avatar      VARCHAR(500) NULL     COMMENT '头像 URL',
  company_id  VARCHAR(36)  NULL     COMMENT '所属公司 ID（HR 必填）',

  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

  UNIQUE INDEX uk_phone (phone),
  INDEX idx_company_id (company_id),
  INDEX idx_role (role),
  CONSTRAINT fk_user_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';
```

#### 测试用例

```sql
-- 用例 1: 插入管理员、HR、求职者各一名
INSERT INTO users (id, phone, password, name, role, status, company_id) VALUES
('user-001', '13800000000', '$2b$10$abcdef...', '系统管理员', 'ADMIN',   'ACTIVE', NULL),
('user-002', '13800000001', '$2b$10$abcdef...', '张HR',       'HR',      'ACTIVE', 'comp-001'),
('user-003', '13800000002', '$2b$10$abcdef...', '王求职',     'CANDIDATE','ACTIVE', NULL);
-- 期望结果: 3 行受影响

-- 用例 2: 重复手机号注册应失败
INSERT INTO users (id, phone, password, name, role, status) VALUES
('user-004', '13800000000', '$2b$10$xxxxxx...', '重复用户', 'CANDIDATE', 'ACTIVE');
-- 期望结果: ERROR 1062 (23000): Duplicate entry '13800000000' for key 'uk_phone'

-- 用例 3: 查询某个公司的所有 HR
SELECT u.id, u.name, u.phone, c.name AS company_name
FROM users u
JOIN companies c ON u.company_id = c.id
WHERE u.role = 'HR' AND c.id = 'comp-001';
-- 期望结果: user-002 | 张HR | 13800000001 | 字节跳动

-- 用例 4: 禁用用户后登录应被拒绝
UPDATE users SET status = 'DISABLED' WHERE id = 'user-003';
SELECT id, name, status FROM users WHERE id = 'user-003';
-- 期望结果: user-003 | 王求职 | DISABLED

-- 用例 5: 统计各角色用户数量
SELECT role, COUNT(*) AS count
FROM users
WHERE status = 'ACTIVE'
GROUP BY role
ORDER BY count DESC;
-- 期望结果: CANDIDATE 1, HR 1, ADMIN 1（user-003 已被禁用不计入）
```

---

### 3.3 jobs — 职位表

存储 HR 发布的职位信息。

```sql
CREATE TABLE jobs (
  id            VARCHAR(36)  NOT NULL PRIMARY KEY COMMENT 'UUID 主键',
  company_id    VARCHAR(36)  NOT NULL COMMENT '所属公司 ID',
  title         VARCHAR(200) NOT NULL COMMENT '职位名称',
  department    VARCHAR(100) NULL     COMMENT '所属部门',
  location      VARCHAR(100) NULL     COMMENT '工作地点',
  type          ENUM('FULL_TIME', 'PART_TIME', 'INTERNSHIP') NOT NULL COMMENT '工作类型：全职/兼职/实习',
  salary_min    INT          NOT NULL COMMENT '最低薪资（元/月）',
  salary_max    INT          NOT NULL COMMENT '最高薪资（元/月）',
  description   TEXT         NOT NULL COMMENT '职位描述',
  requirements  TEXT         NULL     COMMENT '任职要求',
  headcount     INT          NOT NULL DEFAULT 1 COMMENT '招聘人数',
  status        ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE' COMMENT '状态：ACTIVE-招聘中, INACTIVE-已下线',
  deadline      DATETIME     NULL     COMMENT '截止日期',
  published_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',

  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

  INDEX idx_company_id (company_id),
  INDEX idx_status (status),
  INDEX idx_type (type),
  CONSTRAINT fk_job_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='职位表';
```

#### 测试用例

```sql
-- 用例 1: 为字节跳动插入三个职位
INSERT INTO jobs (id, company_id, title, department, location, type, salary_min, salary_max, description, requirements, headcount, status) VALUES
('job-001', 'comp-001', '高级前端工程师', '技术部', '北京', 'FULL_TIME', 30000, 50000, '负责核心产品前端架构', '5年以上React经验', 3, 'ACTIVE'),
('job-002', 'comp-001', '后端开发工程师', '技术部', '北京', 'FULL_TIME', 25000, 45000, '负责微服务架构设计', '3年以上Node.js经验', 5, 'ACTIVE'),
('job-003', 'comp-001', 'UI设计实习生',   '设计部', '北京', 'INTERNSHIP', 4000, 8000,  '参与产品UI设计',    '设计相关专业在校生', 2, 'ACTIVE');
-- 期望结果: 3 行受影响

-- 用例 2: 薪资范围校验（最低 > 最高应被业务层拦截，此处测试插入非法值）
INSERT INTO jobs (id, company_id, title, department, location, type, salary_min, salary_max, description, headcount, status) VALUES
('job-004', 'comp-001', '非法职位', '测试部', '北京', 'FULL_TIME', 50000, 30000, '最低薪资高于最高薪资', 1, 'ACTIVE');
-- 期望结果: SQL 层面不会拦截（业务层校验），插入成功。业务层应有 CHECK 或应用层验证

-- 用例 3: 查询某公司下所有 ACTIVE 的全职职位，按薪资降序排列
SELECT j.title, j.department, j.salary_min, j.salary_max, j.headcount
FROM jobs j
JOIN companies c ON j.company_id = c.id
WHERE c.id = 'comp-001' AND j.status = 'ACTIVE' AND j.type = 'FULL_TIME'
ORDER BY j.salary_max DESC;
-- 期望结果: 高级前端工程师 30000-50000 | 后端开发工程师 25000-45000

-- 用例 4: 将职位下线（INACTIVE）
UPDATE jobs SET status = 'INACTIVE' WHERE id = 'job-002';
SELECT id, title, status FROM jobs WHERE id = 'job-002';
-- 期望结果: job-002 | 后端开发工程师 | INACTIVE

-- 用例 5: 统计每个公司 ACTIVE 职位的数量
SELECT c.name AS company_name, COUNT(*) AS active_job_count
FROM jobs j
JOIN companies c ON j.company_id = c.id
WHERE j.status = 'ACTIVE'
GROUP BY c.name
ORDER BY active_job_count DESC;
-- 期望结果: 字节跳动 2（job-002 已下线）
```

---

### 3.4 resumes — 简历表

存储求职者的简历信息。JSON 字段存储非结构化数据（教育经历、工作经历等）。

```sql
CREATE TABLE resumes (
  id              VARCHAR(36)  NOT NULL PRIMARY KEY COMMENT 'UUID 主键',
  user_id         VARCHAR(36)  NOT NULL COMMENT '所属用户 ID',
  is_default      TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '是否为默认简历（1-是, 0-否）',
  name            VARCHAR(200) NOT NULL COMMENT '简历名称',

  basic_info      JSON         NOT NULL COMMENT '基本信息（姓名、性别、邮箱、电话）',
  job_intention   JSON         NULL     COMMENT '求职意向（期望职位、地点、薪资）',
  educations      JSON         NOT NULL COMMENT '教育经历（学校、学位、专业、起止时间）',
  work_experiences JSON       NULL     COMMENT '工作经历（公司、职位、起止时间、描述）',
  projects        JSON         NULL     COMMENT '项目经历',
  skills          JSON         NOT NULL COMMENT '技能标签',
  attachment      VARCHAR(500) NULL     COMMENT '附件文件 URL',
  completeness    INT          NOT NULL DEFAULT 0 COMMENT '简历完整度（0-100）',

  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

  INDEX idx_user_id (user_id),
  CONSTRAINT fk_resume_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='简历表';
```

#### 测试用例

```sql
-- 用例 1: 插入完整简历
INSERT INTO resumes (id, user_id, is_default, name, basic_info, educations, work_experiences, projects, skills, completeness) VALUES
('res-001', 'user-003', 1, '王求职的简历',
 '{"name":"王求职","gender":"MALE","email":"wang@example.com","phone":"13800000002"}',
 '[{"school":"北京大学","degree":"BACHELOR","major":"计算机科学","startDate":"2016-09","endDate":"2020-07"}]',
 '[{"company":"某科技公司","title":"前端工程师","startDate":"2020-08","endDate":"2023-06","description":"负责Web应用开发"}]',
 '[{"name":"电商平台","role":"前端负责人","startDate":"2021-01","endDate":"2022-12","description":"基于React的电商平台"}]',
 '["React","TypeScript","Node.js"]',
 100);
-- 期望结果: 1 行受影响

-- 用例 2: 一个用户最多 3 份简历（业务层限制），测试插入第 4 份
INSERT INTO resumes (id, user_id, is_default, name, basic_info, educations, skills, completeness) VALUES
('res-002', 'user-003', 0, '简洁版简历',
 '{"name":"王求职","gender":"MALE","email":"wang@example.com","phone":"13800000002"}',
 '[]', '[]', 30);
INSERT INTO resumes (id, user_id, is_default, name, basic_info, educations, skills, completeness) VALUES
('res-003', 'user-003', 0, '英文简历',
 '{"name":"Wang","gender":"MALE","email":"wang@example.com","phone":"13800000002"}',
 '[]', '["English","React"]', 50);
INSERT INTO resumes (id, user_id, is_default, name, basic_info, educations, skills, completeness) VALUES
('res-004', 'user-003', 0, '第四份简历',
 '{"name":"王求职","gender":"MALE","email":"wang@example.com","phone":"13800000002"}',
 '[]', '[]', 20);
-- 期望结果: 前 3 次成功，第 4 次 SQL 层面成功（业务层限制）

-- 用例 3: JSON 字段查询 — 找出技能包含 "React" 的简历
SELECT r.id, r.name, r.skills
FROM resumes r
WHERE JSON_CONTAINS(r.skills, '"React"');
-- 期望结果: res-001 | 王求职的简历 | ["React","TypeScript","Node.js"]

-- 用例 4: 切换默认简历（先将原默认设为 0，再将目标设为 1）
UPDATE resumes SET is_default = 0 WHERE user_id = 'user-003' AND is_default = 1;
UPDATE resumes SET is_default = 1 WHERE id = 'res-003';
SELECT id, name, is_default FROM resumes WHERE user_id = 'user-003' ORDER BY is_default DESC;
-- 期望结果: res-003 | 英文简历 | 1 （其余为 0）

-- 用例 5: 统计简历完整度分布
SELECT
  CASE
    WHEN completeness = 100 THEN '100% 完整'
    WHEN completeness >= 80 THEN '80%-99%'
    WHEN completeness >= 50 THEN '50%-79%'
    ELSE '50% 以下'
  END AS completeness_level,
  COUNT(*) AS count
FROM resumes
GROUP BY completeness_level
ORDER BY count DESC;
-- 期望结果: 100% 完整 1（res-001），50%-79% 1（res-003），50% 以下 1（res-002）
```

---

### 3.5 applications — 投递申请表

核心业务表，记录求职者对职位的每一次投递及其全生命周期状态。

```sql
CREATE TABLE applications (
  id                 VARCHAR(36)  NOT NULL PRIMARY KEY COMMENT 'UUID 主键',
  candidate_id       VARCHAR(36)  NOT NULL COMMENT '求职者用户 ID',
  job_id             VARCHAR(36)  NOT NULL COMMENT '投递的职位 ID',
  company_id         VARCHAR(36)  NOT NULL COMMENT '所属公司 ID（冗余字段）',
  resume_id          VARCHAR(36)  NOT NULL COMMENT '使用的简历 ID',
  status             ENUM('APPLIED','VIEWED','INTERVIEW_INVITED','INTERVIEW_PASSED',
                          'OFFER_SENT','OFFER_ACCEPTED','OFFER_DECLINED',
                          'NOT_SUITABLE','WITHDRAWN') NOT NULL DEFAULT 'APPLIED' COMMENT '投递状态',
  is_deleted         TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '逻辑删除标志',

  interview_time     DATETIME     NULL COMMENT '面试时间',
  interview_location VARCHAR(255) NULL COMMENT '面试地点',
  interviewer        VARCHAR(100) NULL COMMENT '面试官',
  interview_notes    TEXT         NULL COMMENT '面试备注',

  offer_salary       INT          NULL COMMENT 'Offer 薪资',
  offer_onboard_date DATETIME     NULL COMMENT 'Offer 入职日期',
  offer_benefits     VARCHAR(500) NULL COMMENT 'Offer 福利说明',
  offer_sent_at      DATETIME     NULL COMMENT 'Offer 发送时间',
  offer_response_at  DATETIME     NULL COMMENT 'Offer 回复时间',

  not_suitable_reason VARCHAR(500) NULL COMMENT '不合适原因',

  created_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

  UNIQUE INDEX uk_candidate_job (candidate_id, job_id),
  INDEX idx_company_status (company_id, status),
  INDEX idx_candidate_status (candidate_id, status),
  INDEX idx_job_id (job_id),
  CONSTRAINT fk_app_candidate FOREIGN KEY (candidate_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_app_job       FOREIGN KEY (job_id)       REFERENCES jobs(id)    ON DELETE CASCADE,
  CONSTRAINT fk_app_company   FOREIGN KEY (company_id)   REFERENCES companies(id) ON DELETE CASCADE,
  CONSTRAINT fk_app_resume    FOREIGN KEY (resume_id)    REFERENCES resumes(id)  ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='投递申请表';
```

#### 测试用例

```sql
-- 用例 1: 王求职投递字节跳动的高级前端工程师职位
INSERT INTO applications (id, candidate_id, job_id, company_id, resume_id, status) VALUES
('app-001', 'user-003', 'job-001', 'comp-001', 'res-001', 'APPLIED');
-- 期望结果: 1 行受影响

-- 用例 2: 同一人重复投递同一职位应失败（唯一约束）
INSERT INTO applications (id, candidate_id, job_id, company_id, resume_id, status) VALUES
('app-002', 'user-003', 'job-001', 'comp-001', 'res-001', 'APPLIED');
-- 期望结果: ERROR 1062 (23000): Duplicate entry 'user-003-job-001' for key 'uk_candidate_job'

-- 用例 3: 更新投递状态：HR 标记为已查看 → 邀请面试
UPDATE applications SET status = 'VIEWED'          WHERE id = 'app-001';
UPDATE applications SET status = 'INTERVIEW_INVITED', interview_time = '2025-06-15 10:00:00',
       interview_location = '字节跳动B座3层', interviewer = '张HR'
WHERE id = 'app-001';
SELECT id, status, interview_time, interviewer FROM applications WHERE id = 'app-001';
-- 期望结果: app-001 | INTERVIEW_INVITED | 2025-06-15 10:00:00 | 张HR

-- 用例 4: 查询某公司的所有待处理投递（APPLIED / VIEWED 状态）
SELECT a.id, u.name AS candidate_name, j.title AS job_title, a.status, a.created_at
FROM applications a
JOIN users u ON a.candidate_id = u.id
JOIN jobs j ON a.job_id = j.id
WHERE a.company_id = 'comp-001' AND a.status IN ('APPLIED', 'VIEWED')
ORDER BY a.created_at DESC;
-- 期望结果: app-001 | 王求职 | 高级前端工程师 | VIEWED | ...

-- 用例 5: 统计每个状态的投递数量
SELECT status, COUNT(*) AS count
FROM applications
WHERE is_deleted = 0
GROUP BY status
ORDER BY count DESC;
-- 期望结果: VIEWED 1（app-001 当前为 VIEWED 状态）
```

---

### 3.6 application_timelines — 投递状态变更记录表

记录每次投递状态变更的流水日志。

```sql
CREATE TABLE application_timelines (
  id              VARCHAR(36)  NOT NULL PRIMARY KEY COMMENT 'UUID 主键',
  application_id  VARCHAR(36)  NOT NULL COMMENT '关联的投递 ID',
  from_status     VARCHAR(30)  NULL     COMMENT '变更前状态（NULL 表示首次创建）',
  to_status       VARCHAR(30)  NOT NULL COMMENT '变更后状态',
  operator_id     VARCHAR(36)  NULL     COMMENT '操作人用户 ID',
  remark          VARCHAR(500) NULL     COMMENT '备注说明',

  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',

  INDEX idx_application_id (application_id),
  CONSTRAINT fk_timeline_app FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='投递状态变更记录表';
```

#### 测试用例

```sql
-- 用例 1: 插入投递创建时的初始状态记录
INSERT INTO application_timelines (id, application_id, from_status, to_status, operator_id, remark) VALUES
('tl-001', 'app-001', NULL, 'APPLIED', 'user-003', '求职者提交投递');
-- 期望结果: 1 行受影响

-- 用例 2: 插入状态变更记录：已查看、邀请面试
INSERT INTO application_timelines (id, application_id, from_status, to_status, operator_id, remark) VALUES
('tl-002', 'app-001', 'APPLIED',         'VIEWED',           'user-002', 'HR 已查看简历'),
('tl-003', 'app-001', 'VIEWED',          'INTERVIEW_INVITED', 'user-002', 'HR 发送面试邀请'),
('tl-004', 'app-001', 'INTERVIEW_INVITED', 'INTERVIEW_PASSED', 'user-002', '面试通过，进入审批');
-- 期望结果: 3 行受影响

-- 用例 3: 查询某个投递的完整状态流转记录
SELECT tl.from_status, tl.to_status, u.name AS operator_name, tl.remark, tl.created_at
FROM application_timelines tl
LEFT JOIN users u ON tl.operator_id = u.id
WHERE tl.application_id = 'app-001'
ORDER BY tl.created_at ASC;
-- 期望结果: NULL→APPLIED(王求职) → APPLIED→VIEWED(张HR) → VIEWED→INTERVIEW_INVITED(张HR) → INTERVIEW_INVITED→INTERVIEW_PASSED(张HR)

-- 用例 4: 统计某公司各操作人的处理次数
SELECT u.name AS operator_name, COUNT(*) AS operation_count
FROM application_timelines tl
JOIN applications a ON tl.application_id = a.id
JOIN users u ON tl.operator_id = u.id
WHERE a.company_id = 'comp-001'
GROUP BY u.name
ORDER BY operation_count DESC;
-- 期望结果: 张HR 3

-- 用例 5: 删除投递后，关联的时间线应级联删除
DELETE FROM applications WHERE id = 'app-001';
SELECT COUNT(*) FROM application_timelines WHERE application_id = 'app-001';
-- 期望结果: 0（级联删除）
```

---

### 3.7 interview_approvals — 面试审批表

HR 发起面试审批，管理员或其他审批人进行通过/拒绝操作。

```sql
CREATE TABLE interview_approvals (
  id              VARCHAR(36)  NOT NULL PRIMARY KEY COMMENT 'UUID 主键',
  application_id  VARCHAR(36)  NOT NULL COMMENT '关联的投递 ID',
  approver_id     VARCHAR(36)  NULL     COMMENT '审批人用户 ID',
  status          ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING' COMMENT '审批状态',
  comment         VARCHAR(500) NULL     COMMENT '审批意见',

  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

  INDEX idx_application_id (application_id),
  CONSTRAINT fk_approval_app    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
  CONSTRAINT fk_approval_user   FOREIGN KEY (approver_id)    REFERENCES users(id)        ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='面试审批表';
```

#### 测试用例

```sql
-- 用例 1: HR 为投递创建审批请求（审批人暂时为空）
INSERT INTO interview_approvals (id, application_id, approver_id, status) VALUES
('apr-001', 'app-001', 'user-001', 'PENDING');
-- 期望结果: 1 行受影响

-- 用例 2: 同一投递不能有多个 PENDING 审批（业务层限制）
INSERT INTO interview_approvals (id, application_id, approver_id, status) VALUES
('apr-002', 'app-001', 'user-001', 'PENDING');
-- 期望结果: SQL 允许插入（业务层控制）

-- 用例 3: 审批人通过审批
UPDATE interview_approvals
SET status = 'APPROVED', comment = '候选人技术能力符合要求'
WHERE id = 'apr-001';
SELECT ia.status, ia.comment, u.name AS approver_name
FROM interview_approvals ia
JOIN users u ON ia.approver_id = u.id
WHERE ia.id = 'apr-001';
-- 期望结果: APPROVED | 候选人技术能力符合要求 | 系统管理员

-- 用例 4: 查询某投递的审批状态
SELECT ia.status, ia.comment, u.name AS approver_name, ia.updated_at
FROM interview_approvals ia
LEFT JOIN users u ON ia.approver_id = u.id
WHERE ia.application_id = 'app-001'
ORDER BY ia.updated_at DESC;
-- 期望结果: APPROVED | 候选人技术能力符合要求 | 系统管理员

-- 用例 5: 统计各审批状态的数量
SELECT status, COUNT(*) AS count
FROM interview_approvals
GROUP BY status
ORDER BY count DESC;
-- 期望结果: PENDING 1（apr-002）, APPROVED 1（apr-001）
```

---

### 3.8 notifications — 通知消息表

存储系统推送给用户的通知消息。

```sql
CREATE TABLE notifications (
  id            VARCHAR(36)  NOT NULL PRIMARY KEY COMMENT 'UUID 主键',
  receiver_id   VARCHAR(36)  NOT NULL COMMENT '接收者用户 ID',
  type          ENUM('APPLICATION_SUBMITTED','RESUME_VIEWED','INTERVIEW_INVITED','INTERVIEW_RESPONDED',
                      'APPROVAL_RESULT','MARKED_NOT_SUITABLE','OFFER_SENT','OFFER_RESPONDED',
                      'COMPANY_DISABLED') NOT NULL COMMENT '通知类型',
  title         VARCHAR(200) NOT NULL COMMENT '通知标题',
  content       TEXT         NOT NULL COMMENT '通知内容',
  is_read       TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '是否已读（1-已读, 0-未读）',
  related_id    VARCHAR(36)  NULL     COMMENT '关联业务 ID（投递ID等）',

  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',

  INDEX idx_receiver_unread (receiver_id, is_read),
  CONSTRAINT fk_notification_receiver FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='通知消息表';
```

#### 测试用例

```sql
-- 用例 1: 插入一条新的投递通知给 HR
INSERT INTO notifications (id, receiver_id, type, title, content, related_id, is_read) VALUES
('notif-001', 'user-002', 'APPLICATION_SUBMITTED', '新的投递',
 '王求职投递了"高级前端工程师"职位', 'app-001', 0);
-- 期望结果: 1 行受影响

-- 用例 2: 查询某用户的未读通知数量
SELECT COUNT(*) AS unread_count
FROM notifications
WHERE receiver_id = 'user-002' AND is_read = 0;
-- 期望结果: 1

-- 用例 3: 分页查询某用户的通知列表（最新优先）
SELECT n.title, n.content, n.type, n.is_read, n.created_at
FROM notifications n
WHERE n.receiver_id = 'user-002'
ORDER BY n.created_at DESC
LIMIT 10 OFFSET 0;
-- 期望结果: 通知列表，最新在前

-- 用例 4: 标记单条通知为已读
UPDATE notifications SET is_read = 1 WHERE id = 'notif-001';
SELECT id, is_read FROM notifications WHERE id = 'notif-001';
-- 期望结果: notif-001 | 1

-- 用例 5: 一键标记全部已读
INSERT INTO notifications (id, receiver_id, type, title, content, related_id, is_read) VALUES
('notif-002', 'user-002', 'INTERVIEW_INVITED', '面试邀请', '请查看面试安排', 'app-001', 0),
('notif-003', 'user-002', 'OFFER_SENT',       'Offer已发', '候选人已接受Offer', 'app-001', 0);
UPDATE notifications SET is_read = 1 WHERE receiver_id = 'user-002' AND is_read = 0;
SELECT COUNT(*) FROM notifications WHERE receiver_id = 'user-002' AND is_read = 1;
-- 期望结果: 3（notif-001 已标记 + notif-002 + notif-003）
```

---

## 4. ER 关系概览

```
┌──────────────┐       ┌──────────────┐
│   companies  │───────│     users    │
│              │ 1:N   │              │
│ id (PK)      │<──────│ company_id   │
│ name (UQ)    │       │ role: HR     │
│ status       │       └──────────────┘
└──────┬───────┘              │
       │                      │ 1:N
       │ 1:N                  │
       │              ┌───────┴────────┐
       │              │    resumes     │
       │              │                │
       │              │ user_id        │
       │              └────────────────┘
       │                     │ 1:N
       │ 1:N                 │
       │            ┌────────┴──────────────┐
       │            │     applications      │
       │            │                       │
       ├────────────┤ candidate_id          │
       │            │ job_id                │
       │            │ company_id            │
       │            │ resume_id             │
       │            │ status                │
       │            └──┬─────────┬──────────┘
       │               │         │
       │               │ 1:N     │ 1:N
       │               │         │
       │  ┌────────────┴──┐  ┌──┴────────────────┐
       │  │application_ti │  │interview_approvals│
       │  │melines        │  │                   │
       │  │               │  │ approver_id       │
       │  │ application_id│  │ status            │
       │  └───────────────┘  └───────────────────┘
       │
       │              ┌──────────────┐
       │              │ notifications│
       │              │              │
       │              │ receiver_id  │
       │              └──────────────┘
```

---

## 5. 索引策略

| 表名 | 索引 | 类型 | 说明 |
|------|------|------|------|
| `companies` | `uk_name` | UNIQUE | 公司名称唯一 |
| `companies` | `idx_status` | BTREE | 按状态过滤 |
| `users` | `uk_phone` | UNIQUE | 手机号唯一登录凭证 |
| `users` | `idx_company_id` | BTREE | 按公司查询 HR |
| `users` | `idx_role` | BTREE | 按角色过滤 |
| `jobs` | `idx_company_id` | BTREE | 按公司查职位 |
| `jobs` | `idx_status` | BTREE | 按状态过滤（招聘中/已下线） |
| `jobs` | `idx_type` | BTREE | 按类型过滤（全职/兼职/实习） |
| `resumes` | `idx_user_id` | BTREE | 按用户查简历 |
| `applications` | `uk_candidate_job` | UNIQUE | 每人每职位只能投递一次 |
| `applications` | `idx_company_status` | COMPOSITE | 公司视角查投递 |
| `applications` | `idx_candidate_status` | COMPOSITE | 求职者视角查投递 |
| `applications` | `idx_job_id` | BTREE | 按职位查投递 |
| `application_timelines` | `idx_application_id` | BTREE | 按投递查流水 |
| `interview_approvals` | `idx_application_id` | BTREE | 按投递查审批 |
| `notifications` | `idx_receiver_unread` | COMPOSITE | 查用户未读通知 |

---

> **文档版本**: v1.0  
> **生成日期**: 2026-05-27  
> **对应 Prisma Schema**: `server/prisma/schema.prisma`  
> **数据库**: MySQL 8.0+ / `project_db`

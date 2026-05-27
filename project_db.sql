/*
 Navicat Premium Dump SQL

 Source Server         : Yjx
 Source Server Type    : MySQL
 Source Server Version : 80043 (8.0.43)
 Source Host           : localhost:3306
 Source Schema         : project_db

 Target Server Type    : MySQL
 Target Server Version : 80043 (8.0.43)
 File Encoding         : 65001

 Date: 27/05/2026 20:09:49
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for _prisma_migrations
-- ----------------------------
DROP TABLE IF EXISTS `_prisma_migrations`;
CREATE TABLE `_prisma_migrations`  (
  `id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `finished_at` datetime(3) NULL DEFAULT NULL,
  `migration_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `logs` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `rolled_back_at` datetime(3) NULL DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `applied_steps_count` int UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of _prisma_migrations
-- ----------------------------
INSERT INTO `_prisma_migrations` VALUES ('83f5184c-34ab-4c27-ba0d-dc37d6aae0b4', '6d4e78eeb261e699e52339eb398f8dc6d27f6264bca22e737612093e178ccee0', '2026-05-27 08:00:20.608', '20260527080018_init', NULL, NULL, '2026-05-27 08:00:18.984', 1);

-- ----------------------------
-- Table structure for application
-- ----------------------------
DROP TABLE IF EXISTS `application`;
CREATE TABLE `application`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `candidateId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `jobId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `companyId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `resumeId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('APPLIED','VIEWED','INTERVIEW_INVITED','INTERVIEW_PASSED','OFFER_SENT','OFFER_ACCEPTED','OFFER_DECLINED','NOT_SUITABLE','WITHDRAWN') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'APPLIED',
  `isDeleted` tinyint(1) NOT NULL DEFAULT 0,
  `interviewTime` datetime(3) NULL DEFAULT NULL,
  `interviewLocation` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `interviewer` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `interviewNotes` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `offerSalary` int NULL DEFAULT NULL,
  `offerOnboardDate` datetime(3) NULL DEFAULT NULL,
  `offerBenefits` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `offerSentAt` datetime(3) NULL DEFAULT NULL,
  `offerResponseAt` datetime(3) NULL DEFAULT NULL,
  `notSuitableReason` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `Application_candidateId_jobId_key`(`candidateId` ASC, `jobId` ASC) USING BTREE,
  INDEX `Application_companyId_status_idx`(`companyId` ASC, `status` ASC) USING BTREE,
  INDEX `Application_candidateId_status_idx`(`candidateId` ASC, `status` ASC) USING BTREE,
  INDEX `Application_jobId_idx`(`jobId` ASC) USING BTREE,
  INDEX `Application_resumeId_fkey`(`resumeId` ASC) USING BTREE,
  CONSTRAINT `Application_candidateId_fkey` FOREIGN KEY (`candidateId`) REFERENCES `user` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `Application_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `company` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `Application_jobId_fkey` FOREIGN KEY (`jobId`) REFERENCES `job` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `Application_resumeId_fkey` FOREIGN KEY (`resumeId`) REFERENCES `resume` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of application
-- ----------------------------
INSERT INTO `application` VALUES ('0b7bcfa6-a57a-49bb-8a47-3fd0a83b75ba', 'user-candidate1', '14b3af55-b527-4792-910f-95bc779ef64b', 'company-2', 'resume-1', 'APPLIED', 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-05-27 10:32:43.730', '2026-05-27 10:32:43.730');
INSERT INTO `application` VALUES ('9d0308be-c67c-409e-9266-cc73941b6635', 'user-candidate1', 'job-3', 'company-2', 'resume-1', 'INTERVIEW_INVITED', 0, '2026-05-29 16:00:00.000', '总部', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-05-27 11:23:59.921', '2026-05-27 12:07:03.698');
INSERT INTO `application` VALUES ('app-1', 'user-candidate1', 'job-1', 'company-1', 'resume-1', 'NOT_SUITABLE', 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '???????', '2026-05-27 10:02:54.846', '2026-05-27 12:01:58.467');
INSERT INTO `application` VALUES ('e2cdf1be-f214-47a6-8010-1b8ebd6fb549', 'user-candidate2', 'job-1', 'company-1', 'resume-2', 'INTERVIEW_INVITED', 0, '2026-05-28 16:00:00.000', '总部', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-05-27 12:07:36.660', '2026-05-27 12:08:05.635');

-- ----------------------------
-- Table structure for applicationtimeline
-- ----------------------------
DROP TABLE IF EXISTS `applicationtimeline`;
CREATE TABLE `applicationtimeline`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `applicationId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `fromStatus` enum('APPLIED','VIEWED','INTERVIEW_INVITED','INTERVIEW_PASSED','OFFER_SENT','OFFER_ACCEPTED','OFFER_DECLINED','NOT_SUITABLE','WITHDRAWN') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `toStatus` enum('APPLIED','VIEWED','INTERVIEW_INVITED','INTERVIEW_PASSED','OFFER_SENT','OFFER_ACCEPTED','OFFER_DECLINED','NOT_SUITABLE','WITHDRAWN') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `operatorId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `remark` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `ApplicationTimeline_applicationId_idx`(`applicationId` ASC) USING BTREE,
  CONSTRAINT `ApplicationTimeline_applicationId_fkey` FOREIGN KEY (`applicationId`) REFERENCES `application` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of applicationtimeline
-- ----------------------------
INSERT INTO `applicationtimeline` VALUES ('0f312d5e-0ab3-48f2-9f64-979fa669d95d', 'e2cdf1be-f214-47a6-8010-1b8ebd6fb549', 'APPLIED', 'VIEWED', 'user-hr1', NULL, '2026-05-27 12:07:59.753');
INSERT INTO `applicationtimeline` VALUES ('19841d18-fb6a-4234-84bc-165c3e3b8dda', 'e2cdf1be-f214-47a6-8010-1b8ebd6fb549', 'VIEWED', 'INTERVIEW_INVITED', 'user-hr1', 'Interview scheduled at 总部 on 2026-05-28T16:00:00.000Z', '2026-05-27 12:08:05.633');
INSERT INTO `applicationtimeline` VALUES ('4aeab7eb-c2d5-4c78-b685-d7819f5ca3aa', '0b7bcfa6-a57a-49bb-8a47-3fd0a83b75ba', NULL, 'APPLIED', 'user-candidate1', NULL, '2026-05-27 10:32:43.740');
INSERT INTO `applicationtimeline` VALUES ('6d5da6c6-85b0-4f95-b70e-be189aeff47c', 'e2cdf1be-f214-47a6-8010-1b8ebd6fb549', NULL, 'APPLIED', 'user-candidate2', NULL, '2026-05-27 12:07:36.668');
INSERT INTO `applicationtimeline` VALUES ('857c4cfc-736c-4a03-bd93-acd410b44636', '9d0308be-c67c-409e-9266-cc73941b6635', 'APPLIED', 'VIEWED', 'user-hr2', NULL, '2026-05-27 12:06:54.193');
INSERT INTO `applicationtimeline` VALUES ('9801e124-49c1-400b-934b-ee992f4bb6f1', '9d0308be-c67c-409e-9266-cc73941b6635', NULL, 'APPLIED', 'user-candidate1', NULL, '2026-05-27 11:23:59.938');
INSERT INTO `applicationtimeline` VALUES ('a6cf6a0a-969f-4b85-bae9-a6a3f69eb798', 'app-1', 'APPLIED', 'NOT_SUITABLE', 'user-hr1', NULL, '2026-05-27 12:01:58.463');
INSERT INTO `applicationtimeline` VALUES ('cmpnwbi110001twh03gn1s89d', 'app-1', NULL, 'APPLIED', 'user-candidate1', NULL, '2026-05-27 10:02:54.853');
INSERT INTO `applicationtimeline` VALUES ('dfe4d1bd-6f19-428e-8fa1-9b93c83eabb4', '9d0308be-c67c-409e-9266-cc73941b6635', 'VIEWED', 'INTERVIEW_INVITED', 'user-hr2', 'Interview scheduled at 总部 on 2026-05-29T16:00:00.000Z', '2026-05-27 12:07:03.696');

-- ----------------------------
-- Table structure for company
-- ----------------------------
DROP TABLE IF EXISTS `company`;
CREATE TABLE `company`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `logo` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `description` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `scale` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `industry` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `address` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `website` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `status` enum('ACTIVE','DISABLED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `Company_name_key`(`name` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of company
-- ----------------------------
INSERT INTO `company` VALUES ('6cd0bad9-2af3-4b40-94f0-0a4387b9aef4', 'Yang', NULL, NULL, NULL, NULL, NULL, NULL, 'ACTIVE', '2026-05-27 12:05:07.246', '2026-05-27 12:05:07.246');
INSERT INTO `company` VALUES ('company-1', '字节跳动', NULL, '全球领先的互联网科技公司', 'MORE_THAN_1000', '互联网', '北京市海淀区', 'https://bytedance.com', 'ACTIVE', '2026-05-27 10:02:54.764', '2026-05-27 10:02:54.764');
INSERT INTO `company` VALUES ('company-2', '阿里巴巴', NULL, '中国最大的电商平台', 'MORE_THAN_1000', '电商', '杭州市余杭区', 'https://alibaba.com', 'ACTIVE', '2026-05-27 10:02:54.771', '2026-05-27 10:02:54.771');

-- ----------------------------
-- Table structure for interviewapproval
-- ----------------------------
DROP TABLE IF EXISTS `interviewapproval`;
CREATE TABLE `interviewapproval`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `applicationId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `approverId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('PENDING','APPROVED','REJECTED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `comment` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `InterviewApproval_applicationId_idx`(`applicationId` ASC) USING BTREE,
  CONSTRAINT `InterviewApproval_applicationId_fkey` FOREIGN KEY (`applicationId`) REFERENCES `application` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of interviewapproval
-- ----------------------------

-- ----------------------------
-- Table structure for job
-- ----------------------------
DROP TABLE IF EXISTS `job`;
CREATE TABLE `job`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `companyId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `department` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `location` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `type` enum('FULL_TIME','PART_TIME','INTERNSHIP') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `salaryMin` int NOT NULL,
  `salaryMax` int NOT NULL,
  `description` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `requirements` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `headcount` int NOT NULL,
  `status` enum('ACTIVE','INACTIVE') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `deadline` datetime(3) NULL DEFAULT NULL,
  `publishedAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `Job_companyId_idx`(`companyId` ASC) USING BTREE,
  INDEX `Job_status_idx`(`status` ASC) USING BTREE,
  CONSTRAINT `Job_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `company` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of job
-- ----------------------------
INSERT INTO `job` VALUES ('14b3af55-b527-4792-910f-95bc779ef64b', 'company-2', '人事管理员', '人事部', '总部', 'FULL_TIME', 6000, 8000, '负责日常管理', NULL, 1, 'INACTIVE', NULL, '2026-05-27 10:22:54.661', '2026-05-27 10:22:54.661', '2026-05-27 12:06:38.984');
INSERT INTO `job` VALUES ('job-1', 'company-1', '高级前端工程师', '技术部', '北京', 'FULL_TIME', 30000, 50000, '负责核心产品的前端架构设计和开发', '5年以上前端经验，精通React', 3, 'ACTIVE', NULL, '2026-05-27 10:02:54.810', '2026-05-27 10:02:54.810', '2026-05-27 10:02:54.810');
INSERT INTO `job` VALUES ('job-2', 'company-1', '后端开发工程师', '技术部', '北京', 'FULL_TIME', 25000, 45000, '负责微服务架构设计和实现', '3年以上Node.js经验', 5, 'ACTIVE', NULL, '2026-05-27 10:02:54.818', '2026-05-27 10:02:54.818', '2026-05-27 10:02:54.818');
INSERT INTO `job` VALUES ('job-3', 'company-2', '产品经理', '产品部', '杭州', 'FULL_TIME', 20000, 35000, '负责电商平台产品规划', '有电商产品经验优先', 2, 'ACTIVE', NULL, '2026-05-27 10:02:54.824', '2026-05-27 10:02:54.824', '2026-05-27 10:02:54.824');

-- ----------------------------
-- Table structure for notification
-- ----------------------------
DROP TABLE IF EXISTS `notification`;
CREATE TABLE `notification`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `receiverId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('APPLICATION_SUBMITTED','RESUME_VIEWED','INTERVIEW_INVITED','INTERVIEW_RESPONDED','APPROVAL_RESULT','MARKED_NOT_SUITABLE','OFFER_SENT','OFFER_RESPONDED','COMPANY_DISABLED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `isRead` tinyint(1) NOT NULL DEFAULT 0,
  `relatedId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `Notification_receiverId_isRead_idx`(`receiverId` ASC, `isRead` ASC) USING BTREE,
  CONSTRAINT `Notification_receiverId_fkey` FOREIGN KEY (`receiverId`) REFERENCES `user` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of notification
-- ----------------------------
INSERT INTO `notification` VALUES ('248f4cb7-5137-4c78-9840-d43da14a52cc', 'user-hr1', 'APPLICATION_SUBMITTED', 'New Job Application', 'Candidate has applied for job: 高级前端工程师', 0, 'e2cdf1be-f214-47a6-8010-1b8ebd6fb549', '2026-05-27 12:07:36.677');
INSERT INTO `notification` VALUES ('432a8b2b-eb52-4be0-9894-a9cd3f6dc1af', 'user-candidate1', 'MARKED_NOT_SUITABLE', 'Application Update', 'Your application has been marked as not suitable.', 1, 'app-1', '2026-05-27 12:01:58.477');
INSERT INTO `notification` VALUES ('6529bd1f-699e-4b08-ba70-9fbbb1cb772e', 'user-candidate2', 'INTERVIEW_INVITED', 'Interview Invitation', 'You have been invited for an interview at 总部 on 2026-05-28T16:00:00.000Z', 1, 'e2cdf1be-f214-47a6-8010-1b8ebd6fb549', '2026-05-27 12:08:05.647');
INSERT INTO `notification` VALUES ('68aaf3ad-05a1-4e80-a2db-9afbd7c016b7', 'user-hr2', 'APPLICATION_SUBMITTED', 'New Job Application', 'Candidate has applied for job: 产品经理', 0, '9d0308be-c67c-409e-9266-cc73941b6635', '2026-05-27 11:23:59.955');
INSERT INTO `notification` VALUES ('6ae948fe-9c16-49a3-9f65-b9b3c88719d7', 'user-candidate1', 'INTERVIEW_INVITED', 'Interview Invitation', 'You have been invited for an interview at 总部 on 2026-05-29T16:00:00.000Z', 0, '9d0308be-c67c-409e-9266-cc73941b6635', '2026-05-27 12:07:03.710');
INSERT INTO `notification` VALUES ('cmpnwbi170003twh0clhvmdvz', 'user-hr1', 'APPLICATION_SUBMITTED', '新的投递', '王求职投递了\"高级前端工程师\"职位', 0, 'app-1', '2026-05-27 10:02:54.859');

-- ----------------------------
-- Table structure for resume
-- ----------------------------
DROP TABLE IF EXISTS `resume`;
CREATE TABLE `resume`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `isDefault` tinyint(1) NOT NULL DEFAULT 0,
  `name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `basicInfo` json NOT NULL,
  `jobIntention` json NULL,
  `educations` json NOT NULL,
  `workExperiences` json NULL,
  `projects` json NULL,
  `skills` json NOT NULL,
  `attachment` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `completeness` int NOT NULL DEFAULT 0,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `Resume_userId_idx`(`userId` ASC) USING BTREE,
  CONSTRAINT `Resume_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of resume
-- ----------------------------
INSERT INTO `resume` VALUES ('8b7f8559-70d2-493e-8145-fb43594e65f6', 'user-candidate1', 0, 'Yang', '{\"name\": \"Yang\"}', 'null', '[]', '[]', '[{}]', '[]', NULL, 29, '2026-05-27 11:24:38.438', '2026-05-27 11:24:42.789');
INSERT INTO `resume` VALUES ('resume-1', 'user-candidate1', 1, '王求职的简历', '{\"name\": \"王求职\", \"email\": \"wang@example.com\", \"phone\": \"13800000003\", \"gender\": \"MALE\"}', 'null', '[{\"major\": \"计算机科学\", \"degree\": \"BACHELOR\", \"school\": \"北京大学\", \"endDate\": \"2020-07\", \"startDate\": \"2016-09\"}]', '[{\"title\": \"前端工程师\", \"company\": \"某科技公司\", \"endDate\": \"2023-06\", \"startDate\": \"2020-08\", \"description\": \"负责Web应用开发\"}]', '[{\"name\": \"电商平台\", \"role\": \"前端负责人\", \"endDate\": \"2022-12\", \"startDate\": \"2021-01\", \"description\": \"基于React的电商平台\"}]', '[\"React\", \"TypeScript\", \"Node.js\"]', NULL, 100, '2026-05-27 10:02:54.831', '2026-05-27 11:24:42.788');
INSERT INTO `resume` VALUES ('resume-2', 'user-candidate2', 1, '赵求职的简历', '{\"name\": \"赵求职\", \"email\": \"zhao@example.com\", \"phone\": \"13800000004\", \"gender\": \"FEMALE\"}', NULL, '[{\"major\": \"软件工程\", \"degree\": \"MASTER\", \"school\": \"浙江大学\", \"endDate\": \"2021-07\", \"startDate\": \"2018-09\"}]', '[]', '[]', '[\"Python\", \"Java\"]', NULL, 70, '2026-05-27 10:02:54.839', '2026-05-27 10:02:54.839');

-- ----------------------------
-- Table structure for user
-- ----------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `role` enum('CANDIDATE','HR','ADMIN') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CANDIDATE',
  `status` enum('ACTIVE','DISABLED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `avatar` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `companyId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `User_phone_key`(`phone` ASC) USING BTREE,
  INDEX `User_companyId_idx`(`companyId` ASC) USING BTREE,
  INDEX `User_phone_idx`(`phone` ASC) USING BTREE,
  CONSTRAINT `User_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `company` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user
-- ----------------------------
INSERT INTO `user` VALUES ('user-admin', '13800000000', '$2b$10$KvWjs7hk2HBzzmwPmv0jGu5iNDKEeTM6RtpF78QqihkcQCvO.a9iK', '系统管理员', 'ADMIN', 'ACTIVE', NULL, NULL, '2026-05-27 10:02:54.778', '2026-05-27 10:02:54.778');
INSERT INTO `user` VALUES ('user-candidate1', '13800000003', '$2b$10$q/MBjAwfn/5HTjRGB/5gbe4zMZ8yQeqxGCcsK3RVu/ZoZ85KdhL9m', '王求职', 'CANDIDATE', 'ACTIVE', NULL, NULL, '2026-05-27 10:02:54.796', '2026-05-27 10:02:54.796');
INSERT INTO `user` VALUES ('user-candidate2', '13800000004', '$2b$10$KvWjs7hk2HBzzmwPmv0jGu5iNDKEeTM6RtpF78QqihkcQCvO.a9iK', '赵求职', 'CANDIDATE', 'ACTIVE', NULL, NULL, '2026-05-27 10:02:54.803', '2026-05-27 10:02:54.803');
INSERT INTO `user` VALUES ('user-hr1', '13800000001', '$2b$10$KvWjs7hk2HBzzmwPmv0jGu5iNDKEeTM6RtpF78QqihkcQCvO.a9iK', '张HR', 'HR', 'ACTIVE', NULL, 'company-1', '2026-05-27 10:02:54.784', '2026-05-27 10:02:54.784');
INSERT INTO `user` VALUES ('user-hr2', '13800000002', '$2b$10$KvWjs7hk2HBzzmwPmv0jGu5iNDKEeTM6RtpF78QqihkcQCvO.a9iK', '李HR', 'HR', 'ACTIVE', NULL, 'company-2', '2026-05-27 10:02:54.790', '2026-05-27 10:02:54.790');

SET FOREIGN_KEY_CHECKS = 1;

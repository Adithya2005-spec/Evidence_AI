CREATE TABLE `caseMatches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sourceCaseId` int NOT NULL,
	`targetCaseId` int NOT NULL,
	`matchScore` decimal(5,2) NOT NULL,
	`matchReason` longtext,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `caseMatches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cases` (
	`id` int AUTO_INCREMENT NOT NULL,
	`caseNumber` varchar(64) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` longtext,
	`status` enum('open','active','closed','archived') NOT NULL DEFAULT 'open',
	`priority` enum('low','medium','high','critical') NOT NULL DEFAULT 'medium',
	`location` varchar(255),
	`tags` text,
	`createdBy` int NOT NULL,
	`assignedTo` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`closedAt` timestamp,
	CONSTRAINT `cases_id` PRIMARY KEY(`id`),
	CONSTRAINT `cases_caseNumber_unique` UNIQUE(`caseNumber`)
);
--> statement-breakpoint
CREATE TABLE `evidence` (
	`id` int AUTO_INCREMENT NOT NULL,
	`caseId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` longtext,
	`type` enum('image','document','video','audio','note','other') NOT NULL,
	`fileKey` varchar(512),
	`fileName` varchar(255),
	`fileSize` int,
	`mimeType` varchar(100),
	`tags` text,
	`isCritical` boolean DEFAULT false,
	`uploadedBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `evidence_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `evidenceAnalysis` (
	`id` int AUTO_INCREMENT NOT NULL,
	`evidenceId` int NOT NULL,
	`analysisType` enum('summary','extraction','classification','similarity') NOT NULL,
	`result` longtext,
	`confidence` decimal(3,2),
	`isHighPriority` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `evidenceAnalysis_id` PRIMARY KEY(`id`)
);

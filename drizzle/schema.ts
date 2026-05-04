import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, longtext, decimal, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Cases table
export const cases = mysqlTable("cases", {
  id: int("id").autoincrement().primaryKey(),
  caseNumber: varchar("caseNumber", { length: 64 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  description: longtext("description"),
  status: mysqlEnum("status", ["open", "active", "closed", "archived"]).default("open").notNull(),
  priority: mysqlEnum("priority", ["low", "medium", "high", "critical"]).default("medium").notNull(),
  location: varchar("location", { length: 255 }),
  tags: text("tags"), // JSON array stored as string
  createdBy: int("createdBy").notNull(),
  assignedTo: int("assignedTo"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  closedAt: timestamp("closedAt"),
});

export type Case = typeof cases.$inferSelect;
export type InsertCase = typeof cases.$inferInsert;

// Evidence table
export const evidence = mysqlTable("evidence", {
  id: int("id").autoincrement().primaryKey(),
  caseId: int("caseId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: longtext("description"),
  type: mysqlEnum("type", ["image", "document", "video", "audio", "note", "other"]).notNull(),
  fileKey: varchar("fileKey", { length: 512 }), // S3 file key
  fileName: varchar("fileName", { length: 255 }),
  fileSize: int("fileSize"),
  mimeType: varchar("mimeType", { length: 100 }),
  tags: text("tags"), // JSON array stored as string
  isCritical: boolean("isCritical").default(false),
  uploadedBy: int("uploadedBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Evidence = typeof evidence.$inferSelect;
export type InsertEvidence = typeof evidence.$inferInsert;

// Evidence Analysis table
export const evidenceAnalysis = mysqlTable("evidenceAnalysis", {
  id: int("id").autoincrement().primaryKey(),
  evidenceId: int("evidenceId").notNull(),
  analysisType: mysqlEnum("analysisType", ["summary", "extraction", "classification", "similarity"]).notNull(),
  result: longtext("result"), // JSON object stored as string
  confidence: decimal("confidence", { precision: 3, scale: 2 }),
  isHighPriority: boolean("isHighPriority").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EvidenceAnalysis = typeof evidenceAnalysis.$inferSelect;
export type InsertEvidenceAnalysis = typeof evidenceAnalysis.$inferInsert;

// Case Matching table
export const caseMatches = mysqlTable("caseMatches", {
  id: int("id").autoincrement().primaryKey(),
  sourceCaseId: int("sourceCaseId").notNull(),
  targetCaseId: int("targetCaseId").notNull(),
  matchScore: decimal("matchScore", { precision: 5, scale: 2 }).notNull(),
  matchReason: longtext("matchReason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CaseMatch = typeof caseMatches.$inferSelect;
export type InsertCaseMatch = typeof caseMatches.$inferInsert;
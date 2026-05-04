import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, cases, evidence, evidenceAnalysis, caseMatches, Case, Evidence, EvidenceAnalysis, CaseMatch, InsertCase, InsertEvidence, InsertEvidenceAnalysis, InsertCaseMatch } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Case queries
export async function createCase(caseData: InsertCase): Promise<Case | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(cases).values(caseData);
  const caseRecord = await getCaseById(result[0].insertId);
  return caseRecord || null;
}

export async function getCaseById(caseId: number): Promise<Case | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(cases).where(eq(cases.id, caseId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getCasesByUser(userId: number): Promise<Case[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(cases).where(eq(cases.createdBy, userId)).orderBy(desc(cases.createdAt));
}

export async function getAllCases(): Promise<Case[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(cases).orderBy(desc(cases.createdAt));
}

export async function updateCase(caseId: number, updates: Partial<Case>): Promise<Case | null> {
  const db = await getDb();
  if (!db) return null;
  await db.update(cases).set(updates).where(eq(cases.id, caseId));
  const caseRecord = await getCaseById(caseId);
  return caseRecord || null;
}

// Evidence queries
export async function createEvidence(evidenceData: InsertEvidence): Promise<Evidence | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(evidence).values(evidenceData);
  const evid = await getEvidenceById(result[0].insertId);
  return evid || null;
}

export async function getEvidenceByCase(caseId: number): Promise<Evidence[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(evidence).where(eq(evidence.caseId, caseId)).orderBy(desc(evidence.createdAt));
}

export async function getEvidenceById(evidenceId: number): Promise<Evidence | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(evidence).where(eq(evidence.id, evidenceId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateEvidence(evidenceId: number, updates: Partial<Evidence>): Promise<Evidence | null> {
  const db = await getDb();
  if (!db) return null;
  await db.update(evidence).set(updates).where(eq(evidence.id, evidenceId));
  const evid = await getEvidenceById(evidenceId);
  return evid || null;
}

// Analysis queries
export async function createAnalysis(analysisData: InsertEvidenceAnalysis): Promise<EvidenceAnalysis | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(evidenceAnalysis).values(analysisData);
  const analysis = await getAnalysisById(result[0].insertId);
  return analysis || null;
}

export async function getAnalysisByEvidence(evidenceId: number): Promise<EvidenceAnalysis[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(evidenceAnalysis).where(eq(evidenceAnalysis.evidenceId, evidenceId)).orderBy(desc(evidenceAnalysis.createdAt));
}

export async function getAnalysisById(analysisId: number): Promise<EvidenceAnalysis | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(evidenceAnalysis).where(eq(evidenceAnalysis.id, analysisId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Case Matching queries
export async function createCaseMatch(matchData: InsertCaseMatch): Promise<CaseMatch | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(caseMatches).values(matchData);
  const match = await getCaseMatchById(result[0].insertId);
  return match || null;
}

export async function getCaseMatchById(matchId: number): Promise<CaseMatch | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(caseMatches).where(eq(caseMatches.id, matchId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getMatchesForCase(sourceCaseId: number): Promise<CaseMatch[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(caseMatches).where(eq(caseMatches.sourceCaseId, sourceCaseId)).orderBy(desc(caseMatches.matchScore));
}

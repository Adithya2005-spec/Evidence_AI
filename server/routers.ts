import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  createCase,
  getCaseById,
  getCasesByUser,
  getAllCases,
  updateCase,
  createEvidence,
  getEvidenceByCase,
  getEvidenceById,
  updateEvidence,
  createAnalysis,
  getAnalysisByEvidence,
  createCaseMatch,
  getMatchesForCase,
} from "./db";
import { invokeLLM } from "./_core/llm";
import { notifyOwner } from "./_core/notification";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Cases Router
  cases: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role === "admin") {
        return getAllCases();
      }
      return getCasesByUser(ctx.user.id);
    }),

    getById: protectedProcedure
      .input(z.object({ caseId: z.number() }))
      .query(async ({ input }) => {
        return getCaseById(input.caseId);
      }),

    create: protectedProcedure
      .input(
        z.object({
          caseNumber: z.string().min(1),
          title: z.string().min(1),
          description: z.string().optional(),
          priority: z.enum(["low", "medium", "high", "critical"]).default("medium"),
          location: z.string().optional(),
          tags: z.array(z.string()).default([]),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const newCase = await createCase({
          caseNumber: input.caseNumber,
          title: input.title,
          description: input.description || null,
          priority: input.priority,
          location: input.location || null,
          tags: JSON.stringify(input.tags),
          createdBy: ctx.user.id,
          status: "open",
        });

        // Notify owner of new case
        if (newCase) {
          await notifyOwner({
            title: "New Case Created",
            content: `Case "${newCase.title}" (${newCase.caseNumber}) has been created by ${ctx.user.name || ctx.user.email}.`,
          });
        }

        return newCase;
      }),

    update: protectedProcedure
      .input(
        z.object({
          caseId: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          status: z.enum(["open", "active", "closed", "archived"]).optional(),
          priority: z.enum(["low", "medium", "high", "critical"]).optional(),
          location: z.string().optional(),
          tags: z.array(z.string()).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const existingCase = await getCaseById(input.caseId);
        if (!existingCase) throw new Error("Case not found");
        if (existingCase.createdBy !== ctx.user.id && ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }

        const updates: any = {};
        if (input.title !== undefined) updates.title = input.title;
        if (input.description !== undefined) updates.description = input.description;
        if (input.status !== undefined) updates.status = input.status;
        if (input.priority !== undefined) updates.priority = input.priority;
        if (input.location !== undefined) updates.location = input.location;
        if (input.tags !== undefined) updates.tags = JSON.stringify(input.tags);

        return updateCase(input.caseId, updates);
      }),
  }),

  // Evidence Router
  evidence: router({
    getByCase: protectedProcedure
      .input(z.object({ caseId: z.number() }))
      .query(async ({ input }) => {
        return getEvidenceByCase(input.caseId);
      }),

    getById: protectedProcedure
      .input(z.object({ evidenceId: z.number() }))
      .query(async ({ input }) => {
        return getEvidenceById(input.evidenceId);
      }),

    create: protectedProcedure
      .input(
        z.object({
          caseId: z.number(),
          title: z.string().min(1),
          description: z.string().optional(),
          type: z.enum(["image", "document", "video", "audio", "note", "other"]),
          fileName: z.string().optional(),
          fileKey: z.string().optional(),
          fileSize: z.number().optional(),
          mimeType: z.string().optional(),
          tags: z.array(z.string()).default([]),
          isCritical: z.boolean().default(false),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const caseRecord = await getCaseById(input.caseId);
        if (!caseRecord) throw new Error("Case not found");
        if (caseRecord.createdBy !== ctx.user.id && ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }

        const newEvidence = await createEvidence({
          caseId: input.caseId,
          title: input.title,
          description: input.description || null,
          type: input.type,
          fileName: input.fileName || null,
          fileKey: input.fileKey || null,
          fileSize: input.fileSize || null,
          mimeType: input.mimeType || null,
          tags: JSON.stringify(input.tags),
          isCritical: input.isCritical,
          uploadedBy: ctx.user.id,
        });

        // Notify owner if critical evidence
        if (newEvidence && input.isCritical) {
          await notifyOwner({
            title: "Critical Evidence Flagged",
            content: `Critical evidence "${newEvidence.title}" has been uploaded to case ${caseRecord.caseNumber}.`,
          });
        }

        return newEvidence;
      }),

    update: protectedProcedure
      .input(
        z.object({
          evidenceId: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          tags: z.array(z.string()).optional(),
          isCritical: z.boolean().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const existingEvidence = await getEvidenceById(input.evidenceId);
        if (!existingEvidence) throw new Error("Evidence not found");

        const caseRecord = await getCaseById(existingEvidence.caseId);
        if (caseRecord?.createdBy !== ctx.user.id && ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }

        const updates: any = {};
        if (input.title !== undefined) updates.title = input.title;
        if (input.description !== undefined) updates.description = input.description;
        if (input.tags !== undefined) updates.tags = JSON.stringify(input.tags);
        if (input.isCritical !== undefined) updates.isCritical = input.isCritical;

        return updateEvidence(input.evidenceId, updates);
      }),
  }),

  // Analysis Router
  analysis: router({
    getByEvidence: protectedProcedure
      .input(z.object({ evidenceId: z.number() }))
      .query(async ({ input }) => {
        return getAnalysisByEvidence(input.evidenceId);
      }),

    analyze: protectedProcedure
      .input(
        z.object({
          evidenceId: z.number(),
          analysisType: z.enum(["summary", "extraction", "classification", "similarity"]),
          content: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const evidence = await getEvidenceById(input.evidenceId);
        if (!evidence) throw new Error("Evidence not found");

        const caseRecord = await getCaseById(evidence.caseId);
        if (caseRecord?.createdBy !== ctx.user.id && ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }

        // Call LLM for analysis
        let analysisPrompt = "";
        switch (input.analysisType) {
          case "summary":
            analysisPrompt = `Provide a concise summary of the following evidence:\n${input.content}`;
            break;
          case "extraction":
            analysisPrompt = `Extract key information and entities from the following evidence:\n${input.content}`;
            break;
          case "classification":
            analysisPrompt = `Classify the following evidence and identify its type and relevance:\n${input.content}`;
            break;
          case "similarity":
            analysisPrompt = `Analyze the following evidence for patterns and similarities with typical investigation cases:\n${input.content}`;
            break;
        }

        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "You are an expert investigative analyst. Provide detailed, structured analysis.",
            },
            { role: "user", content: analysisPrompt },
          ],
        });

        const messageContent = response.choices[0]?.message.content;
        const analysisResult = typeof messageContent === "string" ? messageContent : JSON.stringify(messageContent);
        const isHighPriority = analysisResult.toLowerCase().includes("critical") ||
          analysisResult.toLowerCase().includes("urgent") ||
          analysisResult.toLowerCase().includes("high priority");

        const analysis = await createAnalysis({
          evidenceId: input.evidenceId,
          analysisType: input.analysisType,
          result: analysisResult || null,
          confidence: "0.85",
          isHighPriority,
        });

        // Notify owner if high-priority analysis
        if (analysis && isHighPriority) {
          await notifyOwner({
            title: "High-Priority AI Analysis Complete",
            content: `Analysis of evidence "${evidence.title}" in case ${caseRecord?.caseNumber} has flagged high-priority findings.`,
          });
        }

        return analysis;
      }),
  }),

  // Case Matching Router
  matching: router({
    getMatches: protectedProcedure
      .input(z.object({ caseId: z.number() }))
      .query(async ({ input }) => {
        return getMatchesForCase(input.caseId);
      }),

    findMatches: protectedProcedure
      .input(z.object({ caseId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const sourceCase = await getCaseById(input.caseId);
        if (!sourceCase) throw new Error("Case not found");
        if (sourceCase.createdBy !== ctx.user.id && ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }

        const allCases = await getAllCases();
        const otherCases = allCases.filter(c => c.id !== input.caseId);

        const matches = [];
        for (const targetCase of otherCases) {
          // Calculate match score based on tags and descriptions
          const sourceTags = JSON.parse(sourceCase.tags || "[]");
          const targetTags = JSON.parse(targetCase.tags || "[]");
          const commonTags = sourceTags.filter((tag: string) =>
            targetTags.includes(tag)
          ).length;
          const tagScore = (commonTags / Math.max(sourceTags.length, targetTags.length, 1)) * 100;

          // Simple text similarity
          const sourceText = (sourceCase.title + " " + sourceCase.description).toLowerCase();
          const targetText = (targetCase.title + " " + targetCase.description).toLowerCase();
          const sourceWords = sourceText.split(/\s+/);
          const targetWords = targetText.split(/\s+/);
          const commonWords = sourceWords.filter(word => targetWords.includes(word)).length;
          const textScore = (commonWords / Math.max(sourceWords.length, targetWords.length, 1)) * 100;

          const matchScore = (tagScore * 0.6 + textScore * 0.4);

          if (matchScore > 30) {
            const match = await createCaseMatch({
              sourceCaseId: input.caseId,
              targetCaseId: targetCase.id,
              matchScore: matchScore.toString(),
              matchReason: `Matched on ${commonTags} common tags and ${commonWords} similar keywords`,
            });
            if (match) matches.push(match);
          }
        }

        return matches;
      }),
  }),
});

export type AppRouter = typeof appRouter;

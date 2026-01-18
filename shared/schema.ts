import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const analysisRequestSchema = z.object({
  previousCode: z.string().min(1, "Previous code is required"),
  currentCode: z.string().min(1, "Current code is required"),
  language: z.string().optional(),
});

export const diffLineSchema = z.object({
  originalLineNumber: z.number().nullable(),
  modifiedLineNumber: z.number().nullable(),
  type: z.enum(["added", "removed", "modified", "unchanged"]),
  content: z.string(),
});

export const analysisResponseSchema = z.object({
  summary: z.string(),
  similarity: z.number(),
  diffs: z.array(diffLineSchema),
  features: z.object({
    added: z.array(z.string()),
    removed: z.array(z.string()),
    modified: z.array(z.string()),
    missing: z.array(z.string()),
  }),
  modifications: z.object({
    refactored: z.array(z.string()),
    optimized: z.array(z.string()),
    renamed: z.array(z.string()),
    restructured: z.array(z.string()),
  }),
  stats: z.object({
    previousLines: z.number(),
    currentLines: z.number(),
    netChange: z.number(),
    blankLines: z.number(),
    codeLines: z.union([z.number(), z.object({ previous: z.number(), current: z.number() })]),
  }),
  bugs: z.object({
    previous: z.array(z.string()),
    current: z.array(z.string()),
    stability: z.enum(["previous", "current", "equal"]),
    reason: z.string(),
  }),
  quality: z.object({
    readability: z.string(),
    maintainability: z.string(),
    performance: z.string(),
    complexity: z.string(),
    bestPractices: z.string(),
  }),
  impact: z.object({
    performance: z.string(),
    security: z.string(),
    scalability: z.string(),
    backwardCompatibility: z.string(),
  }),
  suggestions: z.array(z.string()),
});

export type AnalysisRequest = z.infer<typeof analysisRequestSchema>;
export type AnalysisResponse = z.infer<typeof analysisResponseSchema>;
export type DiffLine = z.infer<typeof diffLineSchema>;

// Optional: History table if we want to save analyses
export const analyses = pgTable("analyses", {
  id: serial("id").primaryKey(),
  language: text("language"),
  summary: text("summary"),
  createdAt: timestamp("created_at").defaultNow(),
  // We could store the full JSON result here if needed
  result: jsonb("result"),
});

export const insertAnalysisSchema = createInsertSchema(analyses).omit({ id: true, createdAt: true });
export type Analysis = typeof analyses.$inferSelect;
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;

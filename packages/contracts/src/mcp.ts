import { z } from "zod";
import { ExplanationDepthSchema } from "./curriculum.js";

export const MCP_CONTRACT_VERSION = "1.0.0" as const;

export const AcademyResourceURISchema = z.enum([
  "ui://academy/journey",
  "ui://academy/galaxy-studio",
  "ui://academy/observation-explorer",
  "ui://academy/knowledge-check"
]);
export type AcademyResourceURI = z.infer<typeof AcademyResourceURISchema>;

export const ListJourneysInputSchema = z.object({
  includeStaged: z.boolean().optional().default(true)
});

export const GetModuleInputSchema = z.object({
  moduleSlug: z.string().min(1),
  depth: ExplanationDepthSchema.optional().default("discover")
});

export const GetProvenanceInputSchema = z.object({
  assetId: z.string().min(1).optional().default("hst-acs-ngc1300-opo0501a")
});

export const AskCompanionInputSchema = z.object({
  question: z.string().min(1).max(1000),
  moduleSlug: z.string().min(1),
  depth: ExplanationDepthSchema.optional().default("discover"),
  activityStateSummary: z.string().max(500).optional(),
  aiConsentGranted: z.boolean().optional().default(false)
});

export const RecommendNextInputSchema = z.object({
  currentModuleSlug: z.string().min(1),
  depth: ExplanationDepthSchema.optional().default("discover"),
  visitedModuleSlugs: z.array(z.string()).optional().default([]),
  attemptedModuleSlugs: z.array(z.string()).optional().default([]),
  completedModuleSlugs: z.array(z.string()).optional().default([]),
  curiosityTopic: z.string().max(200).optional(),
  recentCheckSupported: z.boolean().optional(),
  uncertaintyNoted: z.boolean().optional(),
  hintsUsed: z.number().int().min(0).optional(),
  activityStateSummary: z.string().max(500).optional()
});

export const StartActivityInputSchema = z.object({
  moduleSlug: z.string().min(1),
  mode: z.enum(["guided", "free"]).optional().default("guided"),
  confirmIntent: z.boolean().default(true)
});

export const SubmitCheckInputSchema = z.object({
  checkId: z.string().min(1),
  selectedOptionId: z.string().min(1),
  uncertaintyNote: z.string().max(500).optional(),
  confirmIntent: z.boolean().default(true)
});

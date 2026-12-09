import { z } from "zod";
import { ExplanationDepthSchema, type ExplanationDepth } from "./curriculum.js";

export const AIProviderNameSchema = z.enum([
  "deterministic",
  "gemini",
  "anthropic",
  "openai",
  "ollama"
]);
export type AIProviderName = z.infer<typeof AIProviderNameSchema>;

export const SuggestedActionSchema = z.object({
  toolName: z.enum([
    "academy_get_module",
    "academy_get_provenance",
    "academy_recommend_next",
    "academy_start_activity"
  ]),
  label: z.string().min(1),
  arguments: z.record(z.string(), z.union([z.string(), z.boolean(), z.number()])),
  requiresLearnerConfirmation: z.boolean()
});
export type SuggestedAction = z.infer<typeof SuggestedActionSchema>;

export const AIRequestContextSchema = z.object({
  question: z.string().min(1).max(1000),
  moduleSlug: z.string().min(1),
  depth: ExplanationDepthSchema,
  activityStateSummary: z.string().max(500).optional(),
  aiConsentGranted: z.boolean()
});
export type AIRequestContext = z.infer<typeof AIRequestContextSchema>;

export const GroundedCitationRefSchema = z.object({
  citationId: z.string().min(1),
  title: z.string().min(1),
  url: z.string().url()
});
export type GroundedCitationRef = z.infer<typeof GroundedCitationRefSchema>;

export const GroundedAIResponseSchema = z.object({
  answer: z.string().min(1),
  visibleEvidence: z.array(z.string().min(1)),
  interpretations: z.array(z.string().min(1)),
  uncertaintyNotes: z.array(z.string().min(1)),
  citations: z.array(GroundedCitationRefSchema),
  suggestedActions: z.array(SuggestedActionSchema),
  providerUsed: AIProviderNameSchema,
  fallbackUsed: z.boolean(),
  refusedReason: z.string().optional()
});
export type GroundedAIResponse = z.infer<typeof GroundedAIResponseSchema>;

export interface AIProviderAdapter {
  readonly name: AIProviderName;
  isConfigured(): boolean;
  generateGroundedAnswer(input: {
    sanitizedQuestion: string;
    moduleSlug: string;
    depth: ExplanationDepth;
    retrievedChunks: Array<{ id: string; text: string; claimType: string; citationIds: string[] }>;
    provenanceSummary?: string | undefined;
    signal?: AbortSignal | undefined;
  }): Promise<{
    answer: string;
    visibleEvidence: string[];
    interpretations: string[];
    uncertaintyNotes: string[];
    citedIds: string[];
  }>;
}

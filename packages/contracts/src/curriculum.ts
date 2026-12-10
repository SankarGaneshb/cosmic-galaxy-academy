import { z } from "zod";

export const ExplanationDepthSchema = z.enum(["discover", "understand", "investigate"]);
export type ExplanationDepth = z.infer<typeof ExplanationDepthSchema>;

export const ContentKindSchema = z.enum([
  "illustration",
  "simulation",
  "authentic_observation"
]);
export type ContentKind = z.infer<typeof ContentKindSchema>;

export const CitationSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  source: z.string().min(1),
  url: z.string().url(),
  licence: z.string().min(1),
  accessedAt: z.string().min(1)
});
export type Citation = z.infer<typeof CitationSchema>;

export const MediaAssetProvenanceSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  targetObject: z.string().min(1),
  contentKind: ContentKindSchema,
  observatory: z.string().min(1),
  instrument: z.string().min(1),
  filters: z.array(z.string().min(1)).min(1),
  releaseId: z.string().min(1),
  sourceUrl: z.string().url(),
  localAssetPath: z.string().min(1),
  sha256: z.string().min(64).max(64),
  dimensions: z.object({
    width: z.number().int().positive(),
    height: z.number().int().positive()
  }),
  fieldOfViewArcmin: z.string().min(1),
  licence: z.string().min(1),
  requiredCredit: z.string().min(1),
  processingNotes: z.string().min(1),
  knownArtefacts: z.array(z.string().min(1)).min(1),
  unsupportedInferences: z.array(z.string().min(1)).min(1),
  reviewedBy: z.string().min(1),
  reviewStatus: z.enum(["pending_review", "approved"])
});
export type MediaAssetProvenance = z.infer<typeof MediaAssetProvenanceSchema>;

export const DepthContentSchema = z.object({
  summary: z.string().min(1),
  explanation: z.string().min(1),
  keyTakeaways: z.array(z.string().min(1)).min(1),
  guidedPrompts: z.array(z.string().min(1)).min(1)
});
export type DepthContent = z.infer<typeof DepthContentSchema>;

export const KnowledgeCheckOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  isEvidenceSupported: z.boolean(),
  feedback: z.string().min(1)
});
export type KnowledgeCheckOption = z.infer<typeof KnowledgeCheckOptionSchema>;

export const KnowledgeCheckSchema = z.object({
  id: z.string().min(1),
  moduleSlug: z.string().min(1),
  question: z.string().min(1),
  kind: z.enum(["evidence_vs_interpretation", "morphology", "observation"]),
  hint: z.string().min(1),
  options: z.array(KnowledgeCheckOptionSchema).min(2),
  allowUncertaintyNote: z.boolean().default(true),
  citationIds: z.array(z.string().min(1)).min(1)
});
export type KnowledgeCheck = z.infer<typeof KnowledgeCheckSchema>;

export const ModuleStatusSchema = z.enum(["mvp_ready", "phase2_ready", "staged"]);
export type ModuleStatus = z.infer<typeof ModuleStatusSchema>;

export const ActivityTypeSchema = z.enum([
  "galaxy_drawing_studio",
  "morphology_explorer",
  "telescope_primer",
  "observation_explorer",
  "evidence_separator",
  "cosmic_neighbourhood",
  "staged_preview"
]);
export type ActivityType = z.infer<typeof ActivityTypeSchema>;

export const CurriculumModuleSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  order: z.number().int().positive(),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  status: ModuleStatusSchema,
  challengeRelevant: z.boolean(),
  learningObjectives: z.array(z.string().min(1)).min(1),
  activityType: ActivityTypeSchema,
  mediaAssetIds: z.array(z.string().min(1)),
  citationIds: z.array(z.string().min(1)).min(1),
  depths: z.object({
    discover: DepthContentSchema,
    understand: DepthContentSchema,
    investigate: DepthContentSchema
  })
});
export type CurriculumModule = z.infer<typeof CurriculumModuleSchema>;

export const JourneySchema = z.object({
  id: z.string().min(1),
  version: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  moduleSlugs: z.array(z.string().min(1)).min(1)
});
export type Journey = z.infer<typeof JourneySchema>;

export const ContentChunkSchema = z.object({
  id: z.string().min(1),
  moduleSlug: z.string().min(1),
  depth: ExplanationDepthSchema,
  claimType: z.enum(["observable_evidence", "scientific_interpretation", "curriculum_concept", "uncertainty_boundary"]),
  text: z.string().min(1),
  tags: z.array(z.string().min(1)).min(1),
  citationIds: z.array(z.string().min(1)).min(1)
});
export type ContentChunk = z.infer<typeof ContentChunkSchema>;

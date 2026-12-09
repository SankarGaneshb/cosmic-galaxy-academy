import { z } from "zod";
import { ExplanationDepthSchema } from "./curriculum.js";

export const LearnerPaceSchema = z.enum(["relaxed", "steady", "deep_dive"]);
export type LearnerPace = z.infer<typeof LearnerPaceSchema>;

export const LearnerPreferencesSchema = z.object({
  depth: ExplanationDepthSchema.default("discover"),
  pace: LearnerPaceSchema.default("steady"),
  aiEnabled: z.boolean().default(true),
  aiExternalConsent: z.boolean().default(false)
});
export type LearnerPreferences = z.infer<typeof LearnerPreferencesSchema>;

export const LocalProgressSnapshotSchema = z.object({
  version: z.literal("1.0.0"),
  preferences: LearnerPreferencesSchema,
  visitedModuleSlugs: z.array(z.string()),
  completedCheckIds: z.array(z.string()),
  lastModuleSlug: z.string().optional(),
  updatedAt: z.string()
});
export type LocalProgressSnapshot = z.infer<typeof LocalProgressSnapshotSchema>;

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

export const JournalEntrySchema = z.object({
  id: z.string().min(1),
  moduleSlug: z.string().min(1),
  title: z.string().min(1).max(120),
  notes: z.string().min(1).max(2000),
  createdAt: z.string(),
  updatedAt: z.string()
});
export type JournalEntry = z.infer<typeof JournalEntrySchema>;

export const LocalProgressSnapshotSchema = z.object({
  version: z.literal("1.0.0"),
  preferences: LearnerPreferencesSchema,
  visitedModuleSlugs: z.array(z.string()),
  completedCheckIds: z.array(z.string()),
  journalEntries: z.array(JournalEntrySchema).default([]),
  lastModuleSlug: z.string().optional(),
  updatedAt: z.string()
});
export type LocalProgressSnapshot = z.infer<typeof LocalProgressSnapshotSchema>;

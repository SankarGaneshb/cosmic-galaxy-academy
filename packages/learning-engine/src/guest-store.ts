import {
  LocalProgressSnapshotSchema,
  type ExplanationDepth,
  type LocalProgressSnapshot
} from "@academy/contracts";

export function createDefaultProgressSnapshot(): LocalProgressSnapshot {
  return {
    version: "1.0.0",
    preferences: {
      depth: "discover",
      pace: "steady",
      aiEnabled: true,
      aiExternalConsent: false
    },
    visitedModuleSlugs: [],
    completedCheckIds: [],
    updatedAt: new Date().toISOString()
  };
}

export function parseProgressSnapshot(rawJson: string): LocalProgressSnapshot {
  try {
    return LocalProgressSnapshotSchema.parse(JSON.parse(rawJson));
  } catch {
    return createDefaultProgressSnapshot();
  }
}

export function markModuleVisited(
  snapshot: LocalProgressSnapshot,
  moduleSlug: string
): LocalProgressSnapshot {
  const visited = snapshot.visitedModuleSlugs.includes(moduleSlug)
    ? snapshot.visitedModuleSlugs
    : [...snapshot.visitedModuleSlugs, moduleSlug];
  return {
    ...snapshot,
    visitedModuleSlugs: visited,
    lastModuleSlug: moduleSlug,
    updatedAt: new Date().toISOString()
  };
}

export function markCheckCompleted(
  snapshot: LocalProgressSnapshot,
  checkId: string
): LocalProgressSnapshot {
  const completed = snapshot.completedCheckIds.includes(checkId)
    ? snapshot.completedCheckIds
    : [...snapshot.completedCheckIds, checkId];
  return {
    ...snapshot,
    completedCheckIds: completed,
    updatedAt: new Date().toISOString()
  };
}

export function setLearnerDepth(
  snapshot: LocalProgressSnapshot,
  depth: ExplanationDepth
): LocalProgressSnapshot {
  return {
    ...snapshot,
    preferences: {
      ...snapshot.preferences,
      depth
    },
    updatedAt: new Date().toISOString()
  };
}

/**
 * Strips all unrelated history and returns only minimal context needed for a single AI turn.
 */
export function toMinimalAIContext(input: {
  snapshot: LocalProgressSnapshot;
  moduleSlug: string;
  question: string;
  activityStateSummary?: string;
}) {
  return {
    question: input.question,
    moduleSlug: input.moduleSlug,
    depth: input.snapshot.preferences.depth,
    activityStateSummary: input.activityStateSummary,
    aiConsentGranted: input.snapshot.preferences.aiExternalConsent
  };
}

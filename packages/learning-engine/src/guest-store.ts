import {
  LocalProgressSnapshotSchema,
  type ExplanationDepth,
  type JournalEntry,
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
    attemptedModuleSlugs: [],
    completedModuleSlugs: [],
    completedCheckIds: [],
    checkOutcomes: {},
    journalEntries: [],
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

export function markModuleAttempted(
  snapshot: LocalProgressSnapshot,
  moduleSlug: string
): LocalProgressSnapshot {
  const attempted = snapshot.attemptedModuleSlugs.includes(moduleSlug)
    ? snapshot.attemptedModuleSlugs
    : [...snapshot.attemptedModuleSlugs, moduleSlug];
  return {
    ...markModuleVisited(snapshot, moduleSlug),
    attemptedModuleSlugs: attempted,
    updatedAt: new Date().toISOString()
  };
}

export function markModuleCompleted(
  snapshot: LocalProgressSnapshot,
  moduleSlug: string
): LocalProgressSnapshot {
  const completed = snapshot.completedModuleSlugs.includes(moduleSlug)
    ? snapshot.completedModuleSlugs
    : [...snapshot.completedModuleSlugs, moduleSlug];
  return {
    ...markModuleAttempted(snapshot, moduleSlug),
    completedModuleSlugs: completed,
    updatedAt: new Date().toISOString()
  };
}

export function recordCheckAttempt(
  snapshot: LocalProgressSnapshot,
  input: {
    moduleSlug: string;
    checkId: string;
    isEvidenceSupported: boolean;
    uncertaintyUsed?: boolean;
    hintsUsed?: boolean;
  }
): LocalProgressSnapshot {
  const prev = snapshot.checkOutcomes[input.checkId];
  const nextSnapshot = input.isEvidenceSupported
    ? markModuleCompleted(markCheckCompleted(snapshot, input.checkId), input.moduleSlug)
    : markModuleAttempted(snapshot, input.moduleSlug);
  return {
    ...nextSnapshot,
    checkOutcomes: {
      ...nextSnapshot.checkOutcomes,
      [input.checkId]: {
        attempts: (prev?.attempts ?? 0) + 1,
        lastSupported: input.isEvidenceSupported,
        uncertaintyUsed: Boolean(input.uncertaintyUsed ?? prev?.uncertaintyUsed),
        hintsUsed: Boolean(input.hintsUsed ?? prev?.hintsUsed)
      }
    },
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
 * Local-first Private Discovery Journal CRUD (#15). Never sent to AI by default.
 */
export function addJournalEntry(
  snapshot: LocalProgressSnapshot,
  entry: { moduleSlug: string; title: string; notes: string }
): LocalProgressSnapshot {
  const now = new Date().toISOString();
  const nextEntry: JournalEntry = {
    id: `jrn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    moduleSlug: entry.moduleSlug,
    title: entry.title.trim(),
    notes: entry.notes.trim(),
    createdAt: now,
    updatedAt: now
  };
  return {
    ...snapshot,
    journalEntries: [nextEntry, ...snapshot.journalEntries],
    updatedAt: now
  };
}

export function updateJournalEntry(
  snapshot: LocalProgressSnapshot,
  id: string,
  patch: { title: string; notes: string }
): LocalProgressSnapshot {
  const now = new Date().toISOString();
  return {
    ...snapshot,
    journalEntries: snapshot.journalEntries.map((e) =>
      e.id === id ? { ...e, title: patch.title.trim(), notes: patch.notes.trim(), updatedAt: now } : e
    ),
    updatedAt: now
  };
}

export function deleteJournalEntry(
  snapshot: LocalProgressSnapshot,
  id: string
): LocalProgressSnapshot {
  return {
    ...snapshot,
    journalEntries: snapshot.journalEntries.filter((e) => e.id !== id),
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

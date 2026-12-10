"use client";

import { useEffect, useState } from "react";
import type { ExplanationDepth, LocalProgressSnapshot } from "@academy/contracts";
import {
  addJournalEntry,
  createDefaultProgressSnapshot,
  deleteJournalEntry,
  markCheckCompleted,
  markModuleVisited,
  parseProgressSnapshot,
  setLearnerDepth,
  updateJournalEntry
} from "@academy/learning-engine";

const STORAGE_KEY = "cga-guest-progress-v1";

export function useGuestProgress() {
  const [snapshot, setSnapshot] = useState<LocalProgressSnapshot>(createDefaultProgressSnapshot);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      setSnapshot(parseProgressSnapshot(raw));
    }
  }, []);

  function update(next: LocalProgressSnapshot) {
    setSnapshot(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  return {
    snapshot,
    setDepth: (depth: ExplanationDepth) => update(setLearnerDepth(snapshot, depth)),
    setAiConsent: (granted: boolean) =>
      update({
        ...snapshot,
        preferences: { ...snapshot.preferences, aiExternalConsent: granted },
        updatedAt: new Date().toISOString()
      }),
    visitModule: (slug: string) => update(markModuleVisited(snapshot, slug)),
    completeCheck: (checkId: string) => update(markCheckCompleted(snapshot, checkId)),
    addJournal: (entry: { moduleSlug: string; title: string; notes: string }) =>
      update(addJournalEntry(snapshot, entry)),
    editJournal: (id: string, patch: { title: string; notes: string }) =>
      update(updateJournalEntry(snapshot, id, patch)),
    removeJournal: (id: string) => update(deleteJournalEntry(snapshot, id)),
    resetProgress: () => update(createDefaultProgressSnapshot())
  };
}

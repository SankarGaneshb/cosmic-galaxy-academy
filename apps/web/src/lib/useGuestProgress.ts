"use client";

import { useCallback, useEffect, useState } from "react";
import type { ExplanationDepth, LocalProgressSnapshot } from "@academy/contracts";
import {
  addJournalEntry,
  createDefaultProgressSnapshot,
  deleteJournalEntry,
  markCheckCompleted,
  markModuleAttempted,
  markModuleCompleted,
  markModuleVisited,
  parseProgressSnapshot,
  recordCheckAttempt,
  setLearnerDepth,
  updateJournalEntry
} from "@academy/learning-engine";

const STORAGE_KEY = "cga-guest-progress-v1";

export function useGuestProgress() {
  const [snapshot, setSnapshot] = useState<LocalProgressSnapshot>(createDefaultProgressSnapshot);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setSnapshot(parseProgressSnapshot(raw));
      }
    } catch {
      // Ignore restricted storage environments
    }
  }, []);

  const update = useCallback(
    (updater: (prev: LocalProgressSnapshot) => LocalProgressSnapshot) => {
      setSnapshot((prev) => {
        const next = updater(prev);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota or private-mode errors
        }
        return next;
      });
    },
    []
  );

  return {
    snapshot,
    setDepth: useCallback((depth: ExplanationDepth) => update((prev) => setLearnerDepth(prev, depth)), [update]),
    setAiConsent: useCallback(
      (granted: boolean) =>
        update((prev) => ({
          ...prev,
          preferences: { ...prev.preferences, aiExternalConsent: granted },
          updatedAt: new Date().toISOString()
        })),
      [update]
    ),
    visitModule: useCallback((slug: string) => update((prev) => markModuleVisited(prev, slug)), [update]),
    attemptModule: useCallback((slug: string) => update((prev) => markModuleAttempted(prev, slug)), [update]),
    completeModule: useCallback((slug: string) => update((prev) => markModuleCompleted(prev, slug)), [update]),
    completeCheck: useCallback((checkId: string) => update((prev) => markCheckCompleted(prev, checkId)), [update]),
    recordCheck: useCallback(
      (input: {
        moduleSlug: string;
        checkId: string;
        isEvidenceSupported: boolean;
        uncertaintyUsed?: boolean;
        hintsUsed?: boolean;
      }) => update((prev) => recordCheckAttempt(prev, input)),
      [update]
    ),
    addJournal: useCallback(
      (entry: { moduleSlug: string; title: string; notes: string }) =>
        update((prev) => addJournalEntry(prev, entry)),
      [update]
    ),
    editJournal: useCallback(
      (id: string, patch: { title: string; notes: string }) =>
        update((prev) => updateJournalEntry(prev, id, patch)),
      [update]
    ),
    removeJournal: useCallback((id: string) => update((prev) => deleteJournalEntry(prev, id)), [update]),
    resetProgress: useCallback(() => update(() => createDefaultProgressSnapshot()), [update])
  };
}

"use client";

import React from "react";
import { modules } from "@academy/content";
import type { GroundedAIResponse, JournalEntry } from "@academy/contracts";
import { DiscoveryJournalPanel } from "@academy/ui";
import { useGuestProgress } from "../../lib/useGuestProgress";

export default function JournalPage() {
  const { snapshot, addJournal, editJournal, removeJournal } = useGuestProgress();

  async function handleReflect(entry: JournalEntry): Promise<GroundedAIResponse> {
    const res = await fetch("/api/companion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: `Reflect on this learner observation: ${entry.title}. ${entry.notes}`,
        moduleSlug: entry.moduleSlug,
        depth: snapshot.preferences.depth,
        aiConsentGranted: snapshot.preferences.aiExternalConsent
      })
    });
    return (await res.json()) as GroundedAIResponse;
  }

  return (
    <main>
      <DiscoveryJournalPanel
        entries={snapshot.journalEntries}
        moduleOptions={modules.map((m) => ({ slug: m.slug, title: m.title }))}
        depth={snapshot.preferences.depth}
        onAdd={addJournal}
        onEdit={editJournal}
        onDelete={removeJournal}
        onReflectWithAI={handleReflect}
      />
    </main>
  );
}

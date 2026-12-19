"use client";

import React from "react";
import { modules } from "@academy/content";
import type { GroundedAIResponse, JournalEntry } from "@academy/contracts";
import { DiscoveryJournalPanel } from "@academy/ui";
import { useGuestProgress } from "../../lib/useGuestProgress";

const isStaticPilot = process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";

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
    <main style={{ display: "grid", gap: "1rem" }}>
      <DiscoveryJournalPanel
        entries={snapshot.journalEntries}
        moduleOptions={modules.map((m) => ({ slug: m.slug, title: m.title }))}
        depth={snapshot.preferences.depth}
        onAdd={addJournal}
        onEdit={editJournal}
        onDelete={removeJournal}
        {...(isStaticPilot ? {} : { onReflectWithAI: handleReflect })}
      />
      {isStaticPilot && (
        <section className="cga-card" aria-label="AI Reflection">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
            <h3 style={{ margin: 0 }}>AI Journal Reflection</h3>
            <span className="cga-badge">Coming Soon</span>
          </div>
          <p style={{ margin: "0.6rem 0 0", color: "var(--cga-text-muted)", lineHeight: 1.55 }}>
            AI-assisted reflection on your discovery journal entries is upcoming in a future release. Your journal
            entries are saved privately in your browser.
          </p>
        </section>
      )}
    </main>
  );
}

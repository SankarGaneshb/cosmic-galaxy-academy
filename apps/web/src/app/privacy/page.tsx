"use client";

import React from "react";
import { useGuestProgress } from "../../lib/useGuestProgress";

export default function PrivacyPage() {
  const { snapshot, setAiConsent, resetProgress } = useGuestProgress();

  function handleExport() {
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cosmic-galaxy-academy-progress.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="cga-card">
      <h1>Guest-First Privacy &amp; AI Data Controls</h1>
      <p style={{ color: "var(--cga-text-muted)", lineHeight: 1.6 }}>
        No registration or account is required to use Cosmic Galaxy Academy. Your preferences and visited modules are stored locally in your browser.
      </p>

      <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", margin: "1rem 0" }}>
        <input
          type="checkbox"
          checked={snapshot.preferences.aiExternalConsent}
          onChange={(e) => setAiConsent(e.target.checked)}
        />
        Allow sending my current question &amp; module context to a configured external AI provider (unchecked = local deterministic mode only).
      </label>

      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "1rem" }}>
        <button type="button" className="cga-btn" onClick={handleExport}>
          Export Local Progress (JSON)
        </button>
        <button type="button" className="cga-btn" onClick={resetProgress}>
          Reset Local Progress
        </button>
      </div>

      <pre style={{ marginTop: "1.25rem", padding: "1rem", borderRadius: "8px", background: "var(--cga-bg)", overflowX: "auto", fontSize: "0.82rem" }}>
        {JSON.stringify(snapshot, null, 2)}
      </pre>
    </main>
  );
}

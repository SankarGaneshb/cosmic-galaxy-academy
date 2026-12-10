"use client";

import React from "react";
import { computePrivateMilestones } from "@academy/learning-engine";
import { useGuestProgress } from "../../lib/useGuestProgress";

export default function PrivacyPage() {
  const { snapshot, setAiConsent, resetProgress } = useGuestProgress();
  const milestones = computePrivateMilestones(snapshot);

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
        Allow sending my current question and lesson topic to an external AI helper (leave unchecked to use built-in, offline-safe astronomy answers only).
      </label>

      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "1rem" }}>
        <button type="button" className="cga-btn" onClick={handleExport}>
          Save a Copy of My Progress (.json)
        </button>
        <button type="button" className="cga-btn" onClick={resetProgress}>
          Reset Local Progress
        </button>
      </div>

      <section style={{ marginTop: "1.5rem" }}>
        <h2>Private Non-Competitive Milestones</h2>
        <p style={{ color: "var(--cga-text-muted)", fontSize: "0.9rem" }}>
          Visible only to you on this device—never ranked publicly and never used for Challenge scoring.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem" }}>
          {milestones.map((m) => (
            <div
              key={m.id}
              style={{
                padding: "0.75rem",
                borderRadius: "8px",
                background: "var(--cga-surface-elevated)",
                border: `1px solid ${m.achieved ? "var(--cga-success)" : "var(--cga-border)"}`
              }}
            >
              <span className="cga-badge">{m.achieved ? "Explored" : "Open"}</span>
              <h3 style={{ margin: "0.4rem 0 0.25rem", fontSize: "1rem" }}>{m.title}</h3>
              <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--cga-text-muted)" }}>{m.description}</p>
            </div>
          ))}
        </div>
      </section>

      <details style={{ marginTop: "1.25rem" }}>
        <summary style={{ cursor: "pointer", color: "var(--cga-text-muted)", fontSize: "0.88rem" }}>
          Inspect saved browser data (technical view)
        </summary>
        <pre style={{ marginTop: "0.6rem", padding: "1rem", borderRadius: "8px", background: "var(--cga-bg)", overflowX: "auto", fontSize: "0.82rem" }}>
          {JSON.stringify(snapshot, null, 2)}
        </pre>
      </details>
    </main>
  );
}

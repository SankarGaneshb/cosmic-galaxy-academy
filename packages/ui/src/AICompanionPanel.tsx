"use client";

import React, { useState } from "react";
import type { ExplanationDepth, GroundedAIResponse } from "@academy/contracts";

export interface AICompanionPanelProps {
  moduleSlug: string;
  depth: ExplanationDepth;
  aiConsentGranted: boolean;
  onConsentChange: (granted: boolean) => void;
  onAsk: (question: string) => Promise<GroundedAIResponse>;
  onSelectAction?: (moduleSlug: string) => void;
}

export function AICompanionPanel({
  moduleSlug,
  depth,
  aiConsentGranted,
  onConsentChange,
  onAsk,
  onSelectAction
}: AICompanionPanelProps) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<GroundedAIResponse | null>(null);
  const [dismissedAction, setDismissedAction] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim() || loading) return;
    setLoading(true);
    setDismissedAction(false);
    try {
      const res = await onAsk(question.trim());
      setResponse(res);
    } finally {
      setLoading(false);
    }
  }

  const depthLabel = depth.charAt(0).toUpperCase() + depth.slice(1);
  return (
    <section className="cga-card" aria-label="Grounded AI Learning Companion">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
        <h3 style={{ margin: 0 }}>AI Learning Companion ({depthLabel})</h3>
        <label style={{ fontSize: "0.84rem", color: "var(--cga-text-muted)", display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <input
            type="checkbox"
            checked={aiConsentGranted}
            onChange={(e) => onConsentChange(e.target.checked)}
          />
          Use external AI helper (leave unchecked for built-in grounded answers)
        </label>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "0.5rem", marginTop: "0.8rem" }}>
        <input
          type="text"
          className="cga-input"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about this astronomy topic..."
          aria-label="Ask the AI learning companion"
          style={{
            flex: 1,
            padding: "0.55rem 0.75rem",
            borderRadius: "8px",
            border: "1px solid var(--cga-border)",
            background: "var(--cga-bg)",
            color: "var(--cga-text)"
          }}
        />
        <button type="submit" className="cga-btn cga-btn-primary" disabled={loading}>
          {loading ? "Thinking..." : "Ask"}
        </button>
      </form>

      {response && (
        <div style={{ marginTop: "1rem", fontSize: "0.92rem" }}>
          <p style={{ marginBottom: "0.5rem" }}>{response.answer}</p>
          <p style={{ fontSize: "0.8rem", color: "var(--cga-text-muted)" }}>
            Answer source:{" "}
            {response.providerUsed === "deterministic"
              ? "Built-in Academy Guide"
              : "AI Learning Helper (grounded in Hubble & NASA sources)"}
          </p>

          {response.visibleEvidence.length > 0 && (
            <div style={{ marginTop: "0.5rem" }}>
              <strong>Visible Evidence:</strong>
              <ul>{response.visibleEvidence.map((item, i) => <li key={i}>{item}</li>)}</ul>
            </div>
          )}

          {response.interpretations.length > 0 && (
            <div style={{ marginTop: "0.5rem" }}>
              <strong>Scientific Interpretations:</strong>
              <ul>{response.interpretations.map((item, i) => <li key={i}>{item}</li>)}</ul>
            </div>
          )}

          {response.uncertaintyNotes.length > 0 && (
            <div style={{ marginTop: "0.5rem", color: "var(--cga-warning)" }}>
              <strong>Uncertainty & Limits:</strong>
              <ul>{response.uncertaintyNotes.map((item, i) => <li key={i}>{item}</li>)}</ul>
            </div>
          )}

          {response.citations.length > 0 && (
            <div style={{ marginTop: "0.5rem", fontSize: "0.84rem" }}>
              <strong>Sources:</strong>{" "}
              {response.citations.map((c) => (
                <a key={c.citationId} href={c.url} target="_blank" rel="noreferrer" style={{ color: "var(--cga-accent-strong)", marginRight: "0.75rem" }}>
                  {c.title}
                </a>
              ))}
            </div>
          )}

          {!dismissedAction && response.suggestedActions.length > 0 && onSelectAction && (
            <div style={{ marginTop: "0.75rem", display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <button
                type="button"
                className="cga-btn"
                onClick={() => onSelectAction(moduleSlug)}
              >
                {response.suggestedActions[0]!.label}
              </button>
              <button
                type="button"
                className="cga-btn"
                onClick={() => setDismissedAction(true)}
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

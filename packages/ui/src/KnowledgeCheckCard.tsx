"use client";

import React, { useState } from "react";
import type { KnowledgeCheck } from "@academy/contracts";

export interface KnowledgeCheckCardProps {
  check: KnowledgeCheck;
  onEvaluated?: (checkId: string, isEvidenceSupported: boolean) => void;
}

export function KnowledgeCheckCard({ check, onEvaluated }: KnowledgeCheckCardProps) {
  const [selectedId, setSelectedId] = useState<string>("");
  const [showHint, setShowHint] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [uncertaintyNote, setUncertaintyNote] = useState("");

  const selectedOption = check.options.find((o) => o.id === selectedId);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOption) return;
    setSubmitted(true);
    onEvaluated?.(check.id, selectedOption.isEvidenceSupported);
  }

  return (
    <section className="cga-card" aria-label="Formative Knowledge Check">
      <span className="cga-badge">Low-Pressure Learning Check (Unscored)</span>
      <h3 style={{ margin: "0.5rem 0" }}>{check.question}</h3>

      <form onSubmit={handleSubmit}>
        <fieldset style={{ border: "none", padding: 0, margin: "0.5rem 0" }}>
          <legend style={{ position: "absolute", width: 1, height: 1, overflow: "hidden" }}>
            {check.question}
          </legend>
          {check.options.map((opt) => (
            <label
              key={opt.id}
              style={{
                display: "block",
                padding: "0.6rem 0.75rem",
                marginBottom: "0.45rem",
                borderRadius: "8px",
                border: "1px solid var(--cga-border)",
                background: selectedId === opt.id ? "var(--cga-surface-elevated)" : "transparent",
                cursor: "pointer"
              }}
            >
              <input
                type="radio"
                name={check.id}
                value={opt.id}
                checked={selectedId === opt.id}
                onChange={() => {
                  setSelectedId(opt.id);
                  setSubmitted(false);
                }}
                style={{ marginRight: "0.5rem" }}
              />
              {opt.label}
            </label>
          ))}
        </fieldset>

        {check.allowUncertaintyNote && (
          <div style={{ margin: "0.6rem 0" }}>
            <label style={{ display: "block", fontSize: "0.85rem", color: "var(--cga-text-muted)", marginBottom: "0.25rem" }}>
              Optional uncertainty or evidence note:
            </label>
            <input
              type="text"
              className="cga-input"
              value={uncertaintyNote}
              onChange={(e) => setUncertaintyNote(e.target.value)}
              placeholder="What makes you confident or unsure?"
              style={{
                width: "100%",
                padding: "0.45rem 0.65rem",
                borderRadius: "8px",
                border: "1px solid var(--cga-border)",
                background: "var(--cga-bg)",
                color: "var(--cga-text)"
              }}
            />
          </div>
        )}

        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
          <button type="submit" className="cga-btn cga-btn-primary" disabled={!selectedId}>
            Check Evidence
          </button>
          <button type="button" className="cga-btn" onClick={() => setShowHint((h) => !h)}>
            {showHint ? "Hide Hint" : "Ask for a Hint"}
          </button>
        </div>
      </form>

      {showHint && (
        <p style={{ marginTop: "0.75rem", color: "var(--cga-accent-strong)", fontSize: "0.9rem" }}>
          <strong>Hint:</strong> {check.hint}
        </p>
      )}

      {submitted && selectedOption && (
        <div
          role="status"
          style={{
            marginTop: "0.85rem",
            padding: "0.75rem",
            borderRadius: "8px",
            background: "var(--cga-surface-elevated)",
            borderLeft: `4px solid ${selectedOption.isEvidenceSupported ? "var(--cga-success)" : "var(--cga-warning)"}`
          }}
        >
          <p style={{ margin: 0 }}>{selectedOption.feedback}</p>
        </div>
      )}
    </section>
  );
}

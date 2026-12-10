"use client";

import React, { useState } from "react";
import type { ExplanationDepth, GroundedAIResponse, JournalEntry } from "@academy/contracts";

export interface DiscoveryJournalPanelProps {
  entries: JournalEntry[];
  moduleOptions: Array<{ slug: string; title: string }>;
  depth: ExplanationDepth;
  onAdd: (entry: { moduleSlug: string; title: string; notes: string }) => void;
  onEdit: (id: string, patch: { title: string; notes: string }) => void;
  onDelete: (id: string) => void;
  onReflectWithAI?: (entry: JournalEntry) => Promise<GroundedAIResponse>;
}

export function DiscoveryJournalPanel({
  entries,
  moduleOptions,
  depth,
  onAdd,
  onEdit,
  onDelete,
  onReflectWithAI
}: DiscoveryJournalPanelProps) {
  const [moduleSlug, setModuleSlug] = useState(moduleOptions[0]?.slug ?? "read-galaxy-image");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [reflectingId, setReflectingId] = useState<string | null>(null);
  const [reflectionByEntry, setReflectionByEntry] = useState<Record<string, GroundedAIResponse>>({});

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !notes.trim()) return;
    if (editingId) {
      onEdit(editingId, { title, notes });
      setEditingId(null);
    } else {
      onAdd({ moduleSlug, title, notes });
    }
    setTitle("");
    setNotes("");
  }

  async function handleReflect(entry: JournalEntry) {
    if (!onReflectWithAI) return;
    setReflectingId(entry.id);
    try {
      const res = await onReflectWithAI(entry);
      setReflectionByEntry((prev) => ({ ...prev, [entry.id]: res }));
    } finally {
      setReflectingId(null);
    }
  }

  const depthLabel = depth.charAt(0).toUpperCase() + depth.slice(1);
  const titleBySlug = new Map(moduleOptions.map((m) => [m.slug, m.title]));

  return (
    <section className="cga-card" aria-label="Private Discovery Journal">
      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
        <h2 style={{ margin: 0 }}>Private Discovery Journal</h2>
        <span className="cga-badge">Local-First &amp; Private</span>
      </div>
      <p style={{ color: "var(--cga-text-muted)", fontSize: "0.9rem", margin: "0.4rem 0 1rem" }}>
        Entries stay in your browser&apos;s local storage and are never shared publicly or sent to an AI provider unless you choose &ldquo;Reflect with AI&rdquo; on a specific note.
      </p>

      <form onSubmit={handleSave} style={{ display: "grid", gap: "0.65rem", marginBottom: "1.25rem" }}>
        <label style={{ fontSize: "0.86rem", color: "var(--cga-text-muted)" }}>
          Linked Module
          <select
            value={moduleSlug}
            onChange={(e) => setModuleSlug(e.target.value)}
            disabled={Boolean(editingId)}
            style={{
              display: "block",
              width: "100%",
              marginTop: "0.25rem",
              padding: "0.5rem",
              borderRadius: "8px",
              border: "1px solid var(--cga-border)",
              background: "var(--cga-bg)",
              color: "var(--cga-text)"
            }}
          >
            {moduleOptions.map((m) => (
              <option key={m.slug} value={m.slug}>{m.title}</option>
            ))}
          </select>
        </label>

        <input
          type="text"
          className="cga-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Observation or question title..."
          aria-label="Journal entry title"
          style={{
            padding: "0.5rem 0.75rem",
            borderRadius: "8px",
            border: "1px solid var(--cga-border)",
            background: "var(--cga-bg)",
            color: "var(--cga-text)"
          }}
        />
        <textarea
          rows={3}
          className="cga-input"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Record what you noticed, what feels uncertain, or questions to investigate..."
          aria-label="Journal entry notes"
          style={{
            padding: "0.5rem 0.75rem",
            borderRadius: "8px",
            border: "1px solid var(--cga-border)",
            background: "var(--cga-bg)",
            color: "var(--cga-text)"
          }}
        />
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button type="submit" className="cga-btn cga-btn-primary">
            {editingId ? "Save Changes" : "Save Private Entry"}
          </button>
          {editingId && (
            <button
              type="button"
              className="cga-btn"
              onClick={() => { setEditingId(null); setTitle(""); setNotes(""); }}
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {entries.length === 0 ? (
        <p style={{ color: "var(--cga-text-muted)", fontSize: "0.9rem" }}>No journal entries yet.</p>
      ) : (
        <div style={{ display: "grid", gap: "0.85rem" }}>
          {entries.map((entry) => {
            const reflection = reflectionByEntry[entry.id];
            return (
              <article
                key={entry.id}
                style={{
                  padding: "0.9rem",
                  borderRadius: "10px",
                  background: "var(--cga-surface-elevated)",
                  border: "1px solid var(--cga-border)"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                  <strong>{entry.title}</strong>
                  <span className="cga-badge">{titleBySlug.get(entry.moduleSlug) ?? entry.moduleSlug}</span>
                </div>
                <p style={{ margin: "0.45rem 0", whiteSpace: "pre-wrap", color: "var(--cga-text-muted)" }}>{entry.notes}</p>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                  <button
                    type="button"
                    className="cga-btn"
                    onClick={() => {
                      setEditingId(entry.id);
                      setModuleSlug(entry.moduleSlug);
                      setTitle(entry.title);
                      setNotes(entry.notes);
                    }}
                  >
                    Edit
                  </button>
                  <button type="button" className="cga-btn" onClick={() => onDelete(entry.id)}>
                    Delete
                  </button>
                  {onReflectWithAI && (
                    <button
                      type="button"
                      className="cga-btn"
                      disabled={reflectingId === entry.id}
                      onClick={() => handleReflect(entry)}
                      title="Opt-in: sends only this entry's text for grounded reflection"
                    >
                      {reflectingId === entry.id ? "Reflecting..." : `Reflect with AI (${depthLabel})`}
                    </button>
                  )}
                </div>

                {reflection && (
                  <div style={{ marginTop: "0.75rem", padding: "0.7rem", borderRadius: "8px", background: "var(--cga-bg)", fontSize: "0.88rem" }}>
                    <p style={{ margin: "0 0 0.35rem" }}>{reflection.answer}</p>
                    <p style={{ margin: 0, color: "var(--cga-warning)", fontSize: "0.82rem" }}>
                      {reflection.uncertaintyNotes[0]}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

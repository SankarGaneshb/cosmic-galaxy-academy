"use client";

import React, { useState } from "react";
import type { MediaAssetProvenance } from "@academy/contracts";

export interface ObservationExplorerProps {
  provenance: MediaAssetProvenance;
  imageSrc: string;
}

const REGIONS = [
  { id: "full", label: "Full Galaxy View", zoom: 1, panX: 0, panY: 0, note: "Overall barred spiral morphology (5.54 x 3.16 arcmin FOV)." },
  { id: "core", label: "Central Bulge & Bar", zoom: 2.2, panX: 0, panY: 0, note: "Bright golden core with inner grand-design spiral and straight stellar bar." },
  { id: "arm", label: "Spiral Arm & Dust", zoom: 2.4, panX: -18, panY: -12, note: "Dark dust lanes, blue young star-forming knots, and pinkish H-alpha regions." }
];

export function ObservationExplorer({ provenance, imageSrc }: ObservationExplorerProps) {
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [showProvenance, setShowProvenance] = useState(false);
  const [activeNote, setActiveNote] = useState(REGIONS[0]!.note);

  return (
    <section className="cga-card" aria-label="Authentic Galaxy Observation Explorer">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
            <h2 style={{ margin: 0 }}>{provenance.title}</h2>
            <span className="cga-badge">Authentic Observation</span>
          </div>
          <p style={{ margin: "0.25rem 0 0", color: "var(--cga-text-muted)", fontSize: "0.88rem" }}>
            Credit: {provenance.requiredCredit}
          </p>
        </div>
        <button
          type="button"
          className="cga-btn"
          aria-expanded={showProvenance}
          onClick={() => setShowProvenance((v) => !v)}
        >
          {showProvenance ? "Hide Provenance & Limits" : "Inspect Provenance & Limits"}
        </button>
      </div>

      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", margin: "0.85rem 0" }}>
        <button type="button" className="cga-btn" onClick={() => setZoom((z) => Math.min(4, +(z + 0.4).toFixed(1)))}>
          Zoom In (+)
        </button>
        <button type="button" className="cga-btn" onClick={() => setZoom((z) => Math.max(1, +(z - 0.4).toFixed(1)))}>
          Zoom Out (-)
        </button>
        <button type="button" className="cga-btn" onClick={() => setPanX((p) => p + 12)}>Pan Left</button>
        <button type="button" className="cga-btn" onClick={() => setPanX((p) => p - 12)}>Pan Right</button>
        <button type="button" className="cga-btn" onClick={() => { setZoom(1); setPanX(0); setPanY(0); setActiveNote(REGIONS[0]!.note); }}>
          Reset View
        </button>
        {REGIONS.map((r) => (
          <button
            key={r.id}
            type="button"
            className="cga-btn"
            onClick={() => { setZoom(r.zoom); setPanX(r.panX); setPanY(r.panY); setActiveNote(r.note); }}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div
        style={{
          overflow: "hidden",
          borderRadius: "10px",
          border: "1px solid var(--cga-border)",
          background: "#02040a",
          height: "clamp(360px, 62vh, 720px)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center"
        }}
      >
        <img
          src={imageSrc}
          alt={`${provenance.targetObject} observed by ${provenance.instrument}`}
          style={{
            width: "100%",
            height: "auto",
            transform: `scale(${zoom}) translate(${panX}%, ${panY}%)`,
            transition: "transform 180ms ease-out"
          }}
        />
      </div>

      <p style={{ marginTop: "0.7rem", fontSize: "0.92rem", color: "var(--cga-accent-strong)" }}>
        <strong>Focus note:</strong> {activeNote}
      </p>

      {showProvenance && (
        <div style={{ marginTop: "0.85rem", padding: "0.9rem", borderRadius: "8px", background: "var(--cga-surface-elevated)", fontSize: "0.88rem" }}>
          <p><strong>Instrument:</strong> {provenance.instrument}</p>
          <p><strong>Filters:</strong> {provenance.filters.join(" | ")}</p>
          <p><strong>Processing:</strong> {provenance.processingNotes}</p>
          <p><strong>Known Artefacts:</strong> {provenance.knownArtefacts.join(" • ")}</p>
          <p><strong>Unsupported Inferences (Cannot measure from this JPEG):</strong> {provenance.unsupportedInferences.join(" • ")}</p>
        </div>
      )}
    </section>
  );
}

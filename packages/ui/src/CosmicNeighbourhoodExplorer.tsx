"use client";

import React, { useState } from "react";

const SCALES = [
  {
    id: "milky-way",
    title: "1. Our Milky Way Galaxy",
    scale: "~100,000 light-years across",
    summary: "A barred spiral galaxy containing hundreds of billions of stars, gas, and dust—our cosmic home.",
    evidenceNote: "We observe the Milky Way from the inside as a glowing band across dark skies."
  },
  {
    id: "local-group",
    title: "2. The Local Group",
    scale: "~10 million light-years across",
    summary: "Our Milky Way, Andromeda (M31), Triangulum (M33), and dozens of dwarf galaxies bound together by gravity.",
    evidenceNote: "Measurements of galaxy motions and distances show the Local Group is gravitationally bound."
  },
  {
    id: "eridanus-ngc1300",
    title: "3. Eridanus Group & NGC 1300",
    scale: "~61 million light-years away",
    summary: "NGC 1300 is a barred spiral galaxy in the constellation Eridanus—the authentic Hubble target for Mission 001.",
    evidenceNote: "In the Hubble ACS/WFC image, tiny extended smudges in the outskirts are even more distant background galaxies."
  },
  {
    id: "cosmic-web",
    title: "4. Galaxy Clusters & Cosmic Web",
    scale: "Hundreds of millions of light-years",
    summary: "Galaxy groups and rich clusters trace vast filaments separated by cosmic voids across the observable universe.",
    evidenceNote: "Mapping 3D cosmic structure requires spectroscopic redshifts, not 2D optical photos alone."
  }
];

export function CosmicNeighbourhoodExplorer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = SCALES[activeIndex]!;

  return (
    <section className="cga-card" aria-label="Cosmic Neighbourhood Scale Explorer">
      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
        <h2 style={{ margin: 0 }}>Cosmic Neighbourhood Scale Explorer</h2>
        <span className="cga-badge">Interactive Scale Explorer</span>
      </div>
      <p style={{ color: "var(--cga-text-muted)", fontSize: "0.92rem", margin: "0.4rem 0 0.85rem" }}>
        Step outward from the Milky Way to NGC 1300 and the large-scale cosmic web.
      </p>

      <div role="tablist" aria-label="Cosmic scales" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        {SCALES.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={idx === activeIndex}
            className={`cga-btn ${idx === activeIndex ? "cga-btn-primary" : ""}`}
            onClick={() => setActiveIndex(idx)}
          >
            {s.title}
          </button>
        ))}
      </div>

      <div style={{ padding: "1rem", borderRadius: "10px", background: "var(--cga-surface-elevated)", border: "1px solid var(--cga-border)" }}>
        <span className="cga-badge">{current.scale}</span>
        <h3 style={{ margin: "0.5rem 0 0.35rem" }}>{current.title}</h3>
        <p style={{ margin: "0 0 0.6rem", lineHeight: 1.55 }}>{current.summary}</p>
        <p style={{ margin: 0, color: "var(--cga-accent-strong)", fontSize: "0.9rem" }}>
          <strong>Observation note:</strong> {current.evidenceNote}
        </p>
      </div>
    </section>
  );
}

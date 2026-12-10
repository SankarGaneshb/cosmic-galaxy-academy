"use client";

import React, { useRef, useState } from "react";
import type { MediaAssetProvenance } from "@academy/contracts";

export interface ObservationExplorerProps {
  provenance: MediaAssetProvenance;
  imageSrc: string;
}

const REGIONS = [
  { id: "full", label: "Full Galaxy", zoom: 1, panX: 0, panY: 0, note: "Overall barred spiral shape across a 5.54 × 3.16 arcminute patch of sky." },
  { id: "core", label: "Central Bulge & Bar", zoom: 2.2, panX: 0, panY: 0, note: "Bright golden core with inner grand-design spiral and straight stellar bar." },
  { id: "arm", label: "Spiral Arm & Dust", zoom: 2.4, panX: -18, panY: -12, note: "Dark dust lanes, blue young star-forming knots, and pinkish H-alpha regions." }
];

export function ObservationExplorer({ provenance, imageSrc }: ObservationExplorerProps) {
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [showProvenance, setShowProvenance] = useState(false);
  const [activeRegionId, setActiveRegionId] = useState("full");
  const [activeNote, setActiveNote] = useState(REGIONS[0]!.note);
  const dragOriginRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  function resetView() {
    setZoom(1);
    setPanX(0);
    setPanY(0);
    setActiveRegionId("full");
    setActiveNote(REGIONS[0]!.note);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      setZoom((z) => Math.min(4, +(z + 0.4).toFixed(1)));
    } else if (e.key === "-") {
      e.preventDefault();
      setZoom((z) => Math.max(1, +(z - 0.4).toFixed(1)));
    } else if (e.key === "0") {
      e.preventDefault();
      resetView();
    } else if (e.key === "ArrowLeft" && zoom > 1) {
      e.preventDefault();
      setPanX((p) => Math.min(40, p + 8));
    } else if (e.key === "ArrowRight" && zoom > 1) {
      e.preventDefault();
      setPanX((p) => Math.max(-40, p - 8));
    } else if (e.key === "ArrowUp" && zoom > 1) {
      e.preventDefault();
      setPanY((p) => Math.min(40, p + 8));
    } else if (e.key === "ArrowDown" && zoom > 1) {
      e.preventDefault();
      setPanY((p) => Math.max(-40, p - 8));
    }
  }

  return (
    <section className="cga-card" aria-label="Authentic Galaxy Observation Explorer">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "0.85rem" }}>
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
          {showProvenance ? "Hide Details & Limits" : "Inspect Details & Limits"}
        </button>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label="Zoomable NGC 1300 observation viewport. Use +, -, arrow keys, or drag when zoomed."
        onKeyDown={handleKeyDown}
        onPointerDown={(e) => {
          if (zoom <= 1) return;
          dragOriginRef.current = { x: e.clientX, y: e.clientY, panX, panY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragOriginRef.current || zoom <= 1) return;
          const dx = ((e.clientX - dragOriginRef.current.x) / e.currentTarget.clientWidth) * 100;
          const dy = ((e.clientY - dragOriginRef.current.y) / e.currentTarget.clientHeight) * 100;
          setPanX(Math.max(-40, Math.min(40, +(dragOriginRef.current.panX + dx).toFixed(1))));
          setPanY(Math.max(-40, Math.min(40, +(dragOriginRef.current.panY + dy).toFixed(1))));
        }}
        onPointerUp={() => {
          dragOriginRef.current = null;
        }}
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: "10px",
          border: "1px solid var(--cga-border)",
          background: "#02040a",
          height: "clamp(380px, 65vh, 740px)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          cursor: zoom > 1 ? "grab" : "default"
        }}
      >
        <img
          src={imageSrc}
          alt={`${provenance.targetObject} observed by ${provenance.instrument}`}
          draggable={false}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            transform: `scale(${zoom}) translate(${panX}%, ${panY}%)`,
            transition: dragOriginRef.current ? "none" : "transform 180ms ease-out",
            userSelect: "none"
          }}
        />

        <div
          role="group"
          aria-label="Zoom controls"
          style={{
            position: "absolute",
            top: "0.65rem",
            right: "0.65rem",
            display: "flex",
            gap: "0.35rem",
            background: "rgba(7, 11, 24, 0.78)",
            padding: "0.3rem",
            borderRadius: "8px",
            border: "1px solid var(--cga-border)",
            backdropFilter: "blur(6px)"
          }}
        >
          <button
            type="button"
            className="cga-btn"
            aria-label="Zoom in"
            title="Zoom in (+)"
            onClick={() => setZoom((z) => Math.min(4, +(z + 0.4).toFixed(1)))}
            style={{ padding: "0.35rem 0.6rem", lineHeight: 1 }}
          >
            +
          </button>
          <button
            type="button"
            className="cga-btn"
            aria-label="Zoom out"
            title="Zoom out (-)"
            onClick={() => setZoom((z) => Math.max(1, +(z - 0.4).toFixed(1)))}
            style={{ padding: "0.35rem 0.6rem", lineHeight: 1 }}
          >
            −
          </button>
          <button
            type="button"
            className="cga-btn"
            aria-label="Full galaxy view"
            title="Full galaxy view (0)"
            onClick={resetView}
            style={{ padding: "0.35rem 0.6rem", lineHeight: 1 }}
          >
            ⛶
          </button>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.6rem", marginTop: "0.75rem" }}>
        <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--cga-accent-strong)" }}>
          <strong>Focus:</strong> {activeNote}
        </p>
        <div role="group" aria-label="Region presets" style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
          {REGIONS.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`cga-btn ${activeRegionId === r.id ? "cga-btn-primary" : ""}`}
              onClick={() => {
                setZoom(r.zoom);
                setPanX(r.panX);
                setPanY(r.panY);
                setActiveRegionId(r.id);
                setActiveNote(r.note);
              }}
              style={{ padding: "0.35rem 0.7rem", fontSize: "0.84rem" }}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {showProvenance && (
        <div style={{ marginTop: "0.85rem", padding: "0.9rem", borderRadius: "8px", background: "var(--cga-surface-elevated)", fontSize: "0.88rem" }}>
          <p><strong>Instrument:</strong> {provenance.instrument}</p>
          <p><strong>Filters:</strong> {provenance.filters.join(" | ")}</p>
          <p><strong>Processing:</strong> {provenance.processingNotes}</p>
          <p><strong>Known Artefacts:</strong> {provenance.knownArtefacts.join(" • ")}</p>
          <p><strong>What this image alone cannot tell us:</strong> {provenance.unsupportedInferences.join(" • ")}</p>
        </div>
      )}
    </section>
  );
}

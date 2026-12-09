import React from "react";
import type { ExplanationDepth } from "@academy/contracts";

const DEPTHS: Array<{ id: ExplanationDepth; label: string; hint: string }> = [
  { id: "discover", label: "Discover", hint: "Accessible intuition & wonder" },
  { id: "understand", label: "Understand", hint: "Physical structure & evidence" },
  { id: "investigate", label: "Investigate", hint: "Data provenance & limits" }
];

export interface DepthSwitcherProps {
  depth: ExplanationDepth;
  onChange: (depth: ExplanationDepth) => void;
}

export function DepthSwitcher({ depth, onChange }: DepthSwitcherProps) {
  return (
    <div role="group" aria-label="Explanation depth" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
      {DEPTHS.map((d) => {
        const active = d.id === depth;
        return (
          <button
            key={d.id}
            type="button"
            aria-pressed={active}
            title={d.hint}
            onClick={() => onChange(d.id)}
            className={`cga-btn ${active ? "cga-btn-primary" : ""}`}
          >
            {d.label}
          </button>
        );
      })}
    </div>
  );
}

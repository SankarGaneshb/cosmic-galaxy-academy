"use client";

import React, { useEffect, useRef, useState } from "react";

export interface StudioStar {
  id: string;
  x: number;
  y: number;
  kind: "star" | "knot";
}

export interface StudioState {
  hasBulge: boolean;
  hasBar: boolean;
  armCount: 0 | 2 | 4;
  stars: StudioStar[];
}

const INITIAL_STATE: StudioState = {
  hasBulge: false,
  hasBar: false,
  armCount: 0,
  stars: []
};

export interface GalaxyDrawingStudioProps {
  onTransitionToObservation?: () => void;
  onStateSummaryChange?: (summary: string) => void;
}

export function GalaxyDrawingStudio({
  onTransitionToObservation,
  onStateSummaryChange
}: GalaxyDrawingStudioProps) {
  const [mode, setMode] = useState<"guided" | "free">("guided");
  const [history, setHistory] = useState<StudioState[]>([INITIAL_STATE]);
  const [replayStep, setReplayStep] = useState<number | null>(null);
  const replayTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function clearReplayTimer() {
    if (replayTimerRef.current !== null) {
      clearInterval(replayTimerRef.current);
      replayTimerRef.current = null;
    }
  }

  useEffect(() => {
    return () => clearReplayTimer();
  }, []);

  const current = replayStep !== null ? (history[replayStep] ?? INITIAL_STATE) : (history[history.length - 1] ?? INITIAL_STATE);

  function pushState(next: StudioState) {
    clearReplayTimer();
    setReplayStep(null);
    setHistory((prev) => [...prev, next]);
    onStateSummaryChange?.(
      `bulge=${next.hasBulge}, bar=${next.hasBar}, arms=${next.armCount}, stars=${next.stars.length}`
    );
  }

  function handleAddStarAt(x: number, y: number) {
    const id = `s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    pushState({
      ...current,
      stars: [...current.stars, { id, x: Math.round(x), y: Math.round(y), kind: current.stars.length % 3 === 0 ? "knot" : "star" }]
    });
  }

  function handleCanvasClick(e: React.MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 400;
    const y = ((e.clientY - rect.top) / rect.height) * 260;
    handleAddStarAt(x, y);
  }

  function handleUndo() {
    clearReplayTimer();
    if (history.length > 1) {
      setReplayStep(null);
      setHistory((prev) => prev.slice(0, -1));
    }
  }

  function handleReset() {
    clearReplayTimer();
    setReplayStep(null);
    setHistory([INITIAL_STATE]);
    onStateSummaryChange?.("reset");
  }

  function handleReplay() {
    clearReplayTimer();
    if (history.length <= 1) return;
    let idx = 0;
    setReplayStep(0);
    replayTimerRef.current = setInterval(() => {
      idx += 1;
      if (idx >= history.length) {
        clearReplayTimer();
        setReplayStep(null);
      } else {
        setReplayStep(idx);
      }
    }, 350);
  }

  return (
    <section className="cga-card" aria-label="Galaxy Drawing Studio">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
        <div>
          <span className="cga-badge">Illustration Only — Not an Art Test</span>
          <h2 style={{ margin: "0.4rem 0 0.2rem" }}>Galaxy Drawing Studio</h2>
          <p style={{ margin: 0, color: "var(--cga-text-muted)", fontSize: "0.92rem" }}>
            Note: Star symbols are playful shorthand—real stars are giant glowing spheres of plasma, not physically star-shaped.
          </p>
        </div>
        <div role="group" aria-label="Studio mode" style={{ display: "flex", gap: "0.5rem" }}>
          <button
            type="button"
            aria-pressed={mode === "guided"}
            className={`cga-btn ${mode === "guided" ? "cga-btn-primary" : ""}`}
            onClick={() => setMode("guided")}
          >
            Guided Mode
          </button>
          <button
            type="button"
            aria-pressed={mode === "free"}
            className={`cga-btn ${mode === "free" ? "cga-btn-primary" : ""}`}
            onClick={() => setMode("free")}
          >
            Free Explore
          </button>
        </div>
      </div>

      {mode === "guided" && (
        <ol style={{ margin: "0.85rem 0", paddingLeft: "1.25rem", color: "var(--cga-text-muted)", fontSize: "0.9rem" }}>
          <li>Start with stars: click the canvas (or use &ldquo;Add Star (Keyboard)&rdquo;) to sprinkle stars.</li>
          <li>Create the bright centre: add a central bulge (and optional stellar bar).</li>
          <li>Draw spiral arms sweeping from the centre or bar ends, then compare with real Hubble NGC 1300.</li>
        </ol>
      )}

      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", margin: "0.85rem 0" }}>
        <button
          type="button"
          className="cga-btn"
          onClick={() => pushState({ ...current, hasBulge: !current.hasBulge })}
        >
          {current.hasBulge ? "Remove Central Bulge" : "Add Central Bulge"}
        </button>
        <button
          type="button"
          className="cga-btn"
          onClick={() => pushState({ ...current, hasBar: !current.hasBar, hasBulge: true })}
        >
          {current.hasBar ? "Remove Stellar Bar" : "Add Stellar Bar"}
        </button>
        <button
          type="button"
          className="cga-btn"
          onClick={() =>
            pushState({
              ...current,
              armCount: current.armCount === 0 ? 2 : current.armCount === 2 ? 4 : 0
            })
          }
        >
          Spiral Arms: {current.armCount}
        </button>
        <button
          type="button"
          className="cga-btn"
          onClick={() =>
            handleAddStarAt(
              60 + ((current.stars.length * 47) % 280),
              40 + ((current.stars.length * 37) % 180)
            )
          }
        >
          Add Star (Keyboard)
        </button>
        <button type="button" className="cga-btn" onClick={handleUndo} disabled={history.length <= 1}>
          Undo
        </button>
        <button type="button" className="cga-btn" onClick={handleReplay} disabled={history.length <= 1}>
          Replay
        </button>
        <button type="button" className="cga-btn" onClick={handleReset}>
          Reset
        </button>
      </div>

      <svg
        viewBox="0 0 400 260"
        role="img"
        aria-label="Interactive galaxy illustration canvas. Click anywhere to place a star symbol."
        onClick={handleCanvasClick}
        style={{
          width: "100%",
          maxHeight: "480px",
          background: "radial-gradient(circle at center, #111b38 0%, #050814 100%)",
          borderRadius: "10px",
          border: "1px solid var(--cga-border)",
          cursor: "crosshair"
        }}
      >
        {current.armCount >= 2 && (
          <g fill="none" stroke="#67b7ff" strokeWidth="6" strokeLinecap="round" opacity="0.75">
            <path d={current.hasBar ? "M 255 130 Q 330 80 345 170" : "M 200 130 Q 290 60 340 165"} />
            <path d={current.hasBar ? "M 145 130 Q 70 180 55 90" : "M 200 130 Q 110 200 60 95"} />
          </g>
        )}
        {current.armCount === 4 && (
          <g fill="none" stroke="#93cfff" strokeWidth="4" strokeLinecap="round" opacity="0.55">
            <path d="M 200 130 Q 250 45 155 40" />
            <path d="M 200 130 Q 150 215 245 220" />
          </g>
        )}
        {current.hasBar && (
          <rect x="142" y="121" width="116" height="18" rx="9" fill="#ffd98e" opacity="0.9" />
        )}
        {current.hasBulge && (
          <circle cx="200" cy="130" r="24" fill="#ffe7a8" opacity="0.95" />
        )}
        {current.stars.map((s) => (
          <g key={s.id} transform={`translate(${s.x}, ${s.y})`} fill={s.kind === "knot" ? "#67b7ff" : "#ffffff"}>
            <polygon points="0,-7 6,3.5 -6,3.5" />
            <polygon points="0,7 6,-3.5 -6,-3.5" />
          </g>
        ))}
      </svg>

      {onTransitionToObservation && (
        <div style={{ marginTop: "1rem", display: "flex", justifyContent: "flex-end" }}>
          <button type="button" className="cga-btn cga-btn-primary" onClick={onTransitionToObservation}>
            Compare with Real Hubble NGC 1300 →
          </button>
        </div>
      )}
    </section>
  );
}

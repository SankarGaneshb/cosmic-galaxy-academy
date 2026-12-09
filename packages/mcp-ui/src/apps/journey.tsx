import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import type { ExplanationDepth } from "@academy/contracts";
import { AICompanionPanel, DepthSwitcher } from "@academy/ui";
import "@academy/ui/tokens.css";
import { useAcademyMcpApp } from "./useAcademyMcpApp.js";

function JourneyMcpApp() {
  const { app, hostConnected } = useAcademyMcpApp("Cosmic Galaxy Academy Journey");
  const [depth, setDepth] = useState<ExplanationDepth>("discover");
  const [consent, setConsent] = useState(false);

  return (
    <main style={{ padding: "1rem", background: "var(--cga-bg)", minHeight: "100vh", color: "var(--cga-text)" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1rem" }}>
        <div>
          <span className="cga-badge">{hostConnected ? "MCP Host Connected" : "Standalone Preview Mode"}</span>
          <h1 style={{ margin: "0.35rem 0 0", fontSize: "1.35rem" }}>Perandam – Cosmic Galaxy Academy Ψ</h1>
        </div>
        <DepthSwitcher depth={depth} onChange={setDepth} />
      </header>

      <AICompanionPanel
        moduleSlug="meet-the-galaxies"
        depth={depth}
        aiConsentGranted={consent}
        onConsentChange={setConsent}
        onAsk={async (question) => {
          if (app && hostConnected) {
            const result = await app.callServerTool({
              name: "academy_ask_companion",
              arguments: { question, moduleSlug: "meet-the-galaxies", depth, aiConsentGranted: consent }
            });
            if (result.structuredContent) {
              return result.structuredContent as never;
            }
          }
          return {
            answer: "In offline preview mode, connect an Academy MCP server or use the standalone web app to query the grounded companion.",
            visibleEvidence: [],
            interpretations: [],
            uncertaintyNotes: ["MCP host tool bridge unavailable in standalone preview."],
            citations: [],
            suggestedActions: [],
            providerUsed: "deterministic",
            fallbackUsed: true
          };
        }}
      />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<JourneyMcpApp />);

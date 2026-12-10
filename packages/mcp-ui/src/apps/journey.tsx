import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import type { ExplanationDepth } from "@academy/contracts";
import { AICompanionPanel, CosmicNeighbourhoodExplorer, DepthSwitcher } from "@academy/ui";
import "@academy/ui/tokens.css";
import { useAcademyMcpApp } from "./useAcademyMcpApp.js";

interface ModuleSummary {
  slug: string;
  order: number;
  title: string;
  subtitle: string;
  status: string;
}

const FALLBACK_MODULES: ModuleSummary[] = [
  { slug: "galaxy-drawing-studio", order: 1, title: "Galaxy Drawing Studio", subtitle: "Create a simplified galaxy illustration", status: "mvp_ready" },
  { slug: "meet-the-galaxies", order: 2, title: "Meet the Galaxies", subtitle: "Recognise spiral, barred spiral, elliptical, and irregular forms", status: "mvp_ready" },
  { slug: "astronomical-observer", order: 3, title: "Become an Astronomical Observer", subtitle: "Understand telescope filters and artefacts", status: "mvp_ready" },
  { slug: "read-galaxy-image", order: 4, title: "Learn to Read a Galaxy Image", subtitle: "Inspect Hubble ACS/WFC NGC 1300", status: "mvp_ready" },
  { slug: "observation-vs-interpretation", order: 5, title: "Observation versus Interpretation", subtitle: "Separate visible evidence from interpretation", status: "mvp_ready" },
  { slug: "cosmic-neighbourhood", order: 6, title: "Our Cosmic Neighbourhood", subtitle: "Connect Milky Way, Local Group, and NGC 1300", status: "phase2_ready" }
];

function JourneyMcpApp() {
  const { app, hostConnected } = useAcademyMcpApp("Cosmic Galaxy Academy Journey");
  const [depth, setDepth] = useState<ExplanationDepth>("discover");
  const [consent, setConsent] = useState(false);
  const [modules, setModules] = useState<ModuleSummary[]>(FALLBACK_MODULES);
  const [activeSlug, setActiveSlug] = useState("meet-the-galaxies");

  useEffect(() => {
    if (!app || !hostConnected) return;
    void app
      .callServerTool({ name: "academy_list_journeys", arguments: { includeStaged: true } })
      .then((res) => {
        const sc = res.structuredContent as { modules?: ModuleSummary[] } | undefined;
        if (sc?.modules && Array.isArray(sc.modules) && sc.modules.length > 0) {
          setModules(sc.modules);
        }
      })
      .catch(() => {});
  }, [app, hostConnected]);

  return (
    <main style={{ padding: "1rem", background: "var(--cga-bg)", minHeight: "100vh", color: "var(--cga-text)", display: "grid", gap: "1rem" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
        <div>
          <span className="cga-badge">{hostConnected ? "MCP Host Connected" : "Standalone Preview Mode"}</span>
          <h1 style={{ margin: "0.35rem 0 0", fontSize: "1.35rem" }}>Perandam – Cosmic Galaxy Academy Ψ</h1>
        </div>
        <DepthSwitcher depth={depth} onChange={setDepth} />
      </header>

      <nav aria-label="Academy modules" style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
        {modules.map((m) => (
          <button
            key={m.slug}
            type="button"
            className={`cga-btn ${activeSlug === m.slug ? "cga-btn-primary" : ""}`}
            onClick={() => setActiveSlug(m.slug)}
          >
            {m.order}. {m.title}
          </button>
        ))}
      </nav>

      {activeSlug === "cosmic-neighbourhood" && <CosmicNeighbourhoodExplorer />}

      <AICompanionPanel
        moduleSlug={activeSlug}
        depth={depth}
        aiConsentGranted={consent}
        onConsentChange={setConsent}
        onAsk={async (question) => {
          if (app && hostConnected) {
            const result = await app.callServerTool({
              name: "academy_ask_companion",
              arguments: { question, moduleSlug: activeSlug, depth, aiConsentGranted: consent }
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

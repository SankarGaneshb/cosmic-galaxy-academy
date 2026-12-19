"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import type {
  Citation,
  CurriculumModule,
  GroundedAIResponse,
  KnowledgeCheck,
  MediaAssetProvenance
} from "@academy/contracts";
import { recommendNextStep } from "@academy/learning-engine";
import {
  AICompanionPanel,
  CosmicNeighbourhoodExplorer,
  DepthSwitcher,
  GalaxyDrawingStudio,
  KnowledgeCheckCard,
  ObservationExplorer
} from "@academy/ui";
import { withBasePath } from "../../../lib/basePath";
import { useGuestProgress } from "../../../lib/useGuestProgress";

const isStaticPilot = process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";

export function ModuleClientView({
  mod,
  citations,
  checks,
  ngcProvenance
}: {
  mod: CurriculumModule;
  citations: Citation[];
  checks: KnowledgeCheck[];
  ngcProvenance?: MediaAssetProvenance | undefined;
}) {
  const router = useRouter();
  const {
    snapshot,
    setDepth,
    setAiConsent,
    visitModule,
    attemptModule,
    recordCheck
  } = useGuestProgress();
  const depth = snapshot.preferences.depth;
  const depthContent = mod.depths[depth];

  useEffect(() => {
    if (!snapshot.visitedModuleSlugs.includes(mod.slug)) {
      visitModule(mod.slug);
    }
  }, [mod.slug, snapshot.visitedModuleSlugs, visitModule]);

  const latestModuleCheck = checks
    .map((chk) => snapshot.checkOutcomes[chk.id])
    .find((outcome) => outcome !== undefined);

  const recommendation = recommendNextStep({
    currentModuleSlug: mod.slug,
    depth,
    visitedModuleSlugs: snapshot.visitedModuleSlugs,
    attemptedModuleSlugs: snapshot.attemptedModuleSlugs,
    completedModuleSlugs: snapshot.completedModuleSlugs,
    recentCheckSupported: latestModuleCheck?.lastSupported,
    uncertaintyNoted: latestModuleCheck?.uncertaintyUsed,
    hintsUsed: latestModuleCheck?.hintsUsed ? 1 : 0
  });

  async function askCompanion(question: string): Promise<GroundedAIResponse> {
    const res = await fetch("/api/companion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question,
        moduleSlug: mod.slug,
        depth,
        aiConsentGranted: snapshot.preferences.aiExternalConsent
      })
    });
    return (await res.json()) as GroundedAIResponse;
  }

  return (
    <main style={{ display: "grid", gap: "1.25rem" }}>
      <section className="cga-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
          <div>
            <span className="cga-badge">
              Module {mod.order} • {mod.status === "mvp_ready" ? "Ready to Explore" : "Extended Exploration"}
            </span>
            <h1 style={{ margin: "0.4rem 0 0.2rem" }}>{mod.title}</h1>
            <p style={{ margin: 0, color: "var(--cga-text-muted)" }}>{mod.subtitle}</p>
          </div>
          <DepthSwitcher depth={depth} onChange={setDepth} />
        </div>

        <p style={{ marginTop: "1rem", fontSize: "1.05rem" }}>{depthContent.summary}</p>
        <p style={{ lineHeight: 1.65, color: "var(--cga-text-muted)" }}>{depthContent.explanation}</p>

        <h3>Key Takeaways ({depth.charAt(0).toUpperCase() + depth.slice(1)})</h3>
        <ul>
          {depthContent.keyTakeaways.map((t, i) => <li key={i}>{t}</li>)}
        </ul>

        <h3>Guided Prompts (No AI Required)</h3>
        <ul>
          {depthContent.guidedPrompts.map((p, i) => <li key={i}>{p}</li>)}
        </ul>

        <div style={{ fontSize: "0.85rem", color: "var(--cga-text-muted)", marginTop: "0.75rem" }}>
          <strong>Sources:</strong>{" "}
          {citations.map((c) => (
            <a key={c.id} href={c.url} target="_blank" rel="noreferrer" style={{ color: "var(--cga-accent-strong)", marginRight: "0.8rem" }}>
              {c.title}
            </a>
          ))}
        </div>
      </section>

      {mod.activityType === "galaxy_drawing_studio" && (
        <GalaxyDrawingStudio
          onStateSummaryChange={() => attemptModule(mod.slug)}
          onTransitionToObservation={() => router.push("/observe/ngc-1300")}
        />
      )}

      {(mod.activityType === "observation_explorer" || mod.activityType === "evidence_separator") && ngcProvenance && (
        <ObservationExplorer provenance={ngcProvenance} imageSrc={withBasePath(ngcProvenance.localAssetPath)} />
      )}

      {mod.activityType === "cosmic_neighbourhood" && (
        <CosmicNeighbourhoodExplorer />
      )}

      {checks.map((chk) => (
        <KnowledgeCheckCard
          key={chk.id}
          check={chk}
          onEvaluated={(id, ok, details) => {
            recordCheck({
              moduleSlug: mod.slug,
              checkId: id,
              isEvidenceSupported: ok,
              uncertaintyUsed: Boolean(details?.uncertaintyNote),
              hintsUsed: Boolean(details?.hintsUsed)
            });
          }}
        />
      ))}

      {isStaticPilot ? (
        <section className="cga-card" aria-label="AI Learning Companion">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
            <h3 style={{ margin: 0 }}>AI Learning Companion</h3>
            <span className="cga-badge">Coming Soon</span>
          </div>
          <p style={{ margin: "0.6rem 0 0", color: "var(--cga-text-muted)", lineHeight: 1.55 }}>
            Interactive AI-guided Q&amp;A is upcoming in a future release. In this pilot, you can explore all
            lessons, guided prompts, the Galaxy Drawing Studio, Hubble NGC 1300 observations, and knowledge checks
            directly.
          </p>
        </section>
      ) : (
        <AICompanionPanel
          moduleSlug={mod.slug}
          depth={depth}
          aiConsentGranted={snapshot.preferences.aiExternalConsent}
          onConsentChange={setAiConsent}
          onAsk={askCompanion}
          onSelectAction={() => router.push(`/modules/${recommendation.recommendedModuleSlug}`)}
        />
      )}

      <section className="cga-card">
        <span className="cga-badge">
          Suggested Next Step • {recommendation.suggestedDepth} depth • {recommendation.suggestedActivityVariation.replace("_", " ")}
        </span>
        <p style={{ margin: "0.5rem 0" }}>
          <strong>Next up:</strong> {recommendation.recommendedTitle} — {recommendation.rationale}
        </p>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className="cga-btn cga-btn-primary"
            onClick={() => {
              setDepth(recommendation.suggestedDepth);
              router.push(`/modules/${recommendation.recommendedModuleSlug}`);
            }}
          >
            Go to {recommendation.recommendedTitle} →
          </button>
          {recommendation.alternatives.map((alt) => (
            <button
              key={alt.moduleSlug}
              type="button"
              className="cga-btn"
              onClick={() => router.push(`/modules/${alt.moduleSlug}`)}
            >
              Or try: {alt.title}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

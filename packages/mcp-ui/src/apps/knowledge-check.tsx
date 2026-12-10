import React from "react";
import { createRoot } from "react-dom/client";
import type { GroundedCitationRef, KnowledgeCheck } from "@academy/contracts";
import { KnowledgeCheckCard } from "@academy/ui";
import "@academy/ui/tokens.css";
import { useAcademyMcpApp } from "./useAcademyMcpApp.js";

interface CheckEvaluationView {
  checkId: string;
  isEvidenceSupported: boolean;
  feedback: string;
  hint: string;
  uncertaintyAcknowledged: boolean;
  citations: GroundedCitationRef[];
  scoringNote: string;
}

const DEFAULT_CHECK: KnowledgeCheck = {
  id: "chk-morphology-1",
  moduleSlug: "meet-the-galaxies",
  kind: "morphology",
  question: "In the Hubble image of NGC 1300, a bright straight structure crosses the centre and two main spiral arms extend from its ends. Which morphology best matches this visible structure?",
  hint: "Look at the central region: do the spiral arms wind directly from a round point, or from the ends of a straight bar?",
  allowUncertaintyNote: true,
  citationIds: ["cit-esa-ngc1300"],
  options: [
    {
      id: "opt-barred-spiral",
      label: "Barred spiral galaxy",
      isEvidenceSupported: true,
      feedback: "Supported by evidence! The prominent straight stellar bar feeding two outer spiral arms is the defining visual signature of a barred spiral galaxy."
    },
    {
      id: "opt-elliptical",
      label: "Elliptical galaxy",
      isEvidenceSupported: false,
      feedback: "Not supported: elliptical galaxies appear smooth and featureless without prominent spiral arms."
    }
  ]
};

function isKnowledgeCheck(data: unknown): data is KnowledgeCheck {
  return Boolean(data && typeof data === "object" && "options" in data && Array.isArray((data as KnowledgeCheck).options));
}

function isCheckEvaluation(data: unknown): data is CheckEvaluationView {
  return Boolean(data && typeof data === "object" && "isEvidenceSupported" in data && "feedback" in data);
}

function KnowledgeCheckMcpApp() {
  const { app, hostConnected, toolData } = useAcademyMcpApp("Formative Knowledge Check");

  if (isCheckEvaluation(toolData)) {
    return (
      <main style={{ padding: "1rem", background: "var(--cga-bg)", minHeight: "100vh", color: "var(--cga-text)" }}>
        <section className="cga-card" aria-label="Formative Check Feedback">
          <span className="cga-badge">{toolData.isEvidenceSupported ? "Evidence Supported" : "Revisit Evidence"}</span>
          <h2 style={{ margin: "0.5rem 0" }}>Formative Check Feedback</h2>
          <p style={{ lineHeight: 1.6 }}>{toolData.feedback}</p>
          <p style={{ color: "var(--cga-accent-strong)", fontSize: "0.9rem" }}>
            <strong>Hint:</strong> {toolData.hint}
          </p>
          <p style={{ color: "var(--cga-text-muted)", fontSize: "0.84rem" }}>{toolData.scoringNote}</p>
        </section>
      </main>
    );
  }

  const check = isKnowledgeCheck(toolData) ? toolData : DEFAULT_CHECK;

  return (
    <main style={{ padding: "1rem", background: "var(--cga-bg)", minHeight: "100vh" }}>
      <KnowledgeCheckCard
        check={check}
        onEvaluated={(checkId) => {
          if (app && hostConnected) {
            const firstOpt = check.options[0]?.id;
            if (firstOpt) {
              void app.callServerTool({
                name: "academy_submit_check",
                arguments: { checkId, selectedOptionId: firstOpt, confirmIntent: true }
              });
            }
          }
        }}
      />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<KnowledgeCheckMcpApp />);

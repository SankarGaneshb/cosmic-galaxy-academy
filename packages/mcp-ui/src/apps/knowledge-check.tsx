import React from "react";
import { createRoot } from "react-dom/client";
import type { KnowledgeCheck } from "@academy/contracts";
import { KnowledgeCheckCard } from "@academy/ui";
import "@academy/ui/tokens.css";
import { useAcademyMcpApp } from "./useAcademyMcpApp.js";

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

function KnowledgeCheckMcpApp() {
  const { toolData } = useAcademyMcpApp("Formative Knowledge Check");
  const check = (toolData as KnowledgeCheck | null) ?? DEFAULT_CHECK;

  return (
    <main style={{ padding: "1rem", background: "var(--cga-bg)", minHeight: "100vh" }}>
      <KnowledgeCheckCard check={check} />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<KnowledgeCheckMcpApp />);

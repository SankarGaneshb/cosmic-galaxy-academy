import { describe, expect, it } from "vitest";
import {
  createDefaultProgressSnapshot,
  evaluateKnowledgeCheck,
  recommendNextStep,
  toMinimalAIContext
} from "./index.js";

describe("Learning Engine", () => {
  it("recommends optional next step grounded in MVP modules", () => {
    const rec = recommendNextStep({
      currentModuleSlug: "galaxy-drawing-studio",
      depth: "discover",
      completedModuleSlugs: ["galaxy-drawing-studio"]
    });
    expect(rec.recommendedModuleSlug).toBe("meet-the-galaxies");
    expect(rec.isOptional).toBe(true);
  });

  it("evaluates formative check without Challenge scoring", () => {
    const res = evaluateKnowledgeCheck({
      checkId: "chk-morphology-1",
      selectedOptionId: "opt-barred-spiral",
      uncertaintyNote: "Checked central bar"
    });
    expect(res.isEvidenceSupported).toBe(true);
    expect(res.uncertaintyAcknowledged).toBe(true);
    expect(res.scoringNote).toContain("does not affect Cosmic Galaxy Challenge scoring");
  });

  it("minimises AI context from guest progress snapshot", () => {
    const snap = createDefaultProgressSnapshot();
    const ctx = toMinimalAIContext({
      snapshot: snap,
      moduleSlug: "read-galaxy-image",
      question: "What are the blue knots?"
    });
    expect(ctx.aiConsentGranted).toBe(false);
    expect(Object.keys(ctx)).not.toContain("visitedModuleSlugs");
  });
});

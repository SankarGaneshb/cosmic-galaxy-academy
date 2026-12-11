import { describe, expect, it } from "vitest";
import {
  addJournalEntry,
  computePrivateMilestones,
  createDefaultProgressSnapshot,
  deleteJournalEntry,
  evaluateKnowledgeCheck,
  getChallengeBridgeContract,
  markModuleVisited,
  recommendNextStep,
  toMinimalAIContext,
  updateJournalEntry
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

  it("supports private Discovery Journal CRUD and non-competitive milestones", () => {
    let snap = createDefaultProgressSnapshot();
    snap = markModuleVisited(snap, "galaxy-drawing-studio");
    snap = addJournalEntry(snap, {
      moduleSlug: "read-galaxy-image",
      title: "Dust lanes in NGC 1300",
      notes: "Dark lanes trace along the straight bar."
    });
    expect(snap.journalEntries).toHaveLength(1);
    const id = snap.journalEntries[0]!.id;
    snap = updateJournalEntry(snap, id, { title: "Updated", notes: "Updated notes" });
    expect(snap.journalEntries[0]!.title).toBe("Updated");
    const milestones = computePrivateMilestones(snap);
    expect(milestones.find((m) => m.id === "ms-first-sketch")?.achieved).toBe(true);
    expect(milestones.find((m) => m.id === "ms-reflective-journaler")?.achieved).toBe(true);
    snap = deleteJournalEntry(snap, id);
    expect(snap.journalEntries).toHaveLength(0);
  });

  it("provides non-gated Mission 001 Challenge bridge contract", () => {
    const bridge = getChallengeBridgeContract("mission-001");
    expect(bridge.webObservationPath).toBe("/observe/ngc-1300");
    expect(bridge.mcpResourceUri).toBe("ui://academy/observation-explorer");
    expect(bridge.boundaryNote).toContain("never gate or score");
  });

  it("adapts depth and activity variation based on learner check and uncertainty signals (#27)", () => {
    const scaffold = recommendNextStep({
      currentModuleSlug: "meet-the-galaxies",
      depth: "understand",
      visitedModuleSlugs: ["galaxy-drawing-studio", "meet-the-galaxies"],
      completedModuleSlugs: [],
      recentCheckSupported: false,
      uncertaintyNoted: true
    });
    expect(scaffold.recommendedModuleSlug).toBe("meet-the-galaxies");
    expect(scaffold.suggestedDepth).toBe("discover");
    expect(scaffold.interpretedSignal).toBe("needs_scaffolding");
    expect(scaffold.suggestedActivityVariation).toBe("hint_review");
    expect(scaffold.alternatives.length).toBeGreaterThan(0);

    const mastery = recommendNextStep({
      currentModuleSlug: "meet-the-galaxies",
      depth: "discover",
      completedModuleSlugs: ["meet-the-galaxies"],
      recentCheckSupported: true,
      uncertaintyNoted: false,
      hintsUsed: 0
    });
    expect(mastery.suggestedDepth).toBe("understand");
    expect(mastery.interpretedSignal).toBe("mastery_ready");
    expect(mastery.recommendedModuleSlug).not.toBe("meet-the-galaxies");
  });
});

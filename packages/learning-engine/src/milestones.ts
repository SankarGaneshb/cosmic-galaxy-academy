import type { LocalProgressSnapshot } from "@academy/contracts";

export interface PrivateMilestone {
  id: string;
  title: string;
  description: string;
  achieved: boolean;
}

/**
 * Derives private, non-competitive learning milestones from local progress (#20).
 * Never ranked publicly and never affects Cosmic Galaxy Challenge scoring.
 */
export function computePrivateMilestones(snapshot: LocalProgressSnapshot): PrivateMilestone[] {
  const visited = new Set(snapshot.visitedModuleSlugs);
  const checks = new Set(snapshot.completedCheckIds);

  return [
    {
      id: "ms-first-sketch",
      title: "First Galaxy Sketch",
      description: "Explored the Galaxy Drawing Studio and compared illustrations with real stars.",
      achieved: visited.has("galaxy-drawing-studio")
    },
    {
      id: "ms-ngc1300-observer",
      title: "NGC 1300 Observer",
      description: "Inspected authentic Hubble ACS/WFC NGC 1300 imagery and provenance.",
      achieved: visited.has("read-galaxy-image") || visited.has("observation-vs-interpretation")
    },
    {
      id: "ms-evidence-checker",
      title: "Evidence-First Thinker",
      description: "Completed a formative evidence check without penalty.",
      achieved: checks.size > 0
    },
    {
      id: "ms-cosmic-explorer",
      title: "Cosmic Neighbourhood Explorer",
      description: "Stepped outward to explore the Local Group and large-scale cosmic structure.",
      achieved: visited.has("cosmic-neighbourhood")
    },
    {
      id: "ms-reflective-journaler",
      title: "Reflective Observer",
      description: "Recorded at least one private observation in your Discovery Journal.",
      achieved: snapshot.journalEntries.length > 0
    }
  ];
}

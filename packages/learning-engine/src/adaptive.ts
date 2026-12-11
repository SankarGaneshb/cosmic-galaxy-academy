import { getModuleBySlug, modules } from "@academy/content";
import type { CurriculumModule, ExplanationDepth } from "@academy/contracts";

export type AdaptiveActivityVariation =
  | "guided_example"
  | "hint_review"
  | "evidence_comparison"
  | "free_explore";

export type LearningSignal =
  | "mastery_ready"
  | "needs_scaffolding"
  | "curiosity_branch"
  | "steady_progress";

export interface AdaptiveAlternative {
  moduleSlug: string;
  title: string;
  depth: ExplanationDepth;
  reason: string;
}

export interface AdaptiveRecommendation {
  recommendedModuleSlug: string;
  recommendedTitle: string;
  suggestedDepth: ExplanationDepth;
  suggestedActivityVariation: AdaptiveActivityVariation;
  interpretedSignal: LearningSignal;
  rationale: string;
  suggestedPrompt: string;
  alternatives: AdaptiveAlternative[];
  isOptional: true;
}

export interface RecommendNextInput {
  currentModuleSlug: string;
  depth: ExplanationDepth;
  visitedModuleSlugs?: string[] | undefined;
  attemptedModuleSlugs?: string[] | undefined;
  completedModuleSlugs?: string[] | undefined;
  curiosityTopic?: string | undefined;
  recentCheckSupported?: boolean | undefined;
  uncertaintyNoted?: boolean | undefined;
  hintsUsed?: number | undefined;
  activityStateSummary?: string | undefined;
}

function stepDownDepth(depth: ExplanationDepth): ExplanationDepth {
  if (depth === "investigate") return "understand";
  return "discover";
}

function stepUpDepth(depth: ExplanationDepth): ExplanationDepth {
  if (depth === "discover") return "understand";
  return "investigate";
}

/**
 * 4-stage learner-state-driven adaptive loop (#27):
 * 1. Understand current exploration (visited/attempted/completed, depth, curiosity, activity)
 * 2. Interpret learning signals (check outcome, uncertainty, hints)
 * 3. Adapt next experience (module, depth, activity variation)
 * 4. Let the learner choose (optional recommendation + alternatives)
 */
export function recommendNextStep(input: RecommendNextInput): AdaptiveRecommendation {
  const completed = new Set(input.completedModuleSlugs ?? []);
  const attempted = new Set(input.attemptedModuleSlugs ?? []);
  const mvpModules = modules.filter((m) => m.status === "mvp_ready");
  const current = getModuleBySlug(input.currentModuleSlug);

  // Stage 2: Interpret learning signals
  const needsScaffolding =
    input.recentCheckSupported === false ||
    Boolean(input.uncertaintyNoted) ||
    (input.hintsUsed ?? 0) > 0;

  const showsMastery =
    input.recentCheckSupported === true &&
    !input.uncertaintyNoted &&
    (input.hintsUsed ?? 0) === 0;

  // Curiosity branch takes priority when explicitly expressed
  if (input.curiosityTopic) {
    const topic = input.curiosityTopic.toLowerCase();
    const topicMatch = findModuleByTopic(mvpModules, topic);
    if (topicMatch) {
      const targetDepth = needsScaffolding ? stepDownDepth(input.depth) : input.depth;
      return {
        recommendedModuleSlug: topicMatch.slug,
        recommendedTitle: topicMatch.title,
        suggestedDepth: targetDepth,
        suggestedActivityVariation: needsScaffolding ? "guided_example" : "evidence_comparison",
        interpretedSignal: "curiosity_branch",
        rationale: `Matches your curiosity about "${input.curiosityTopic}" within the reviewed Challenge-ready Galaxy path.`,
        suggestedPrompt: topicMatch.depths[targetDepth].guidedPrompts[0] ?? topicMatch.subtitle,
        alternatives: buildAlternatives(mvpModules, topicMatch.slug, targetDepth),
        isOptional: true
      };
    }
  }

  // Needs scaffolding: keep or revisit current module with simpler depth and guided example
  if (needsScaffolding && current) {
    const simplerDepth = stepDownDepth(input.depth);
    const variation: AdaptiveActivityVariation =
      input.recentCheckSupported === false ? "hint_review" : "guided_example";
    const observationFallback = mvpModules.find((m) => m.slug === "read-galaxy-image");
    return {
      recommendedModuleSlug: current.slug,
      recommendedTitle: current.title,
      suggestedDepth: simplerDepth,
      suggestedActivityVariation: variation,
      interpretedSignal: "needs_scaffolding",
      rationale:
        input.recentCheckSupported === false
          ? `Let's revisit "${current.title}" at ${simplerDepth} depth with a guided example before moving on.`
          : `Since you noted uncertainty, try "${current.title}" at ${simplerDepth} depth with step-by-step scaffolding.`,
      suggestedPrompt: current.depths[simplerDepth].guidedPrompts[0] ?? current.subtitle,
      alternatives: [
        ...buildAlternatives(mvpModules, current.slug, input.depth),
        ...(observationFallback && observationFallback.slug !== current.slug
          ? [
              {
                moduleSlug: observationFallback.slug,
                title: observationFallback.title,
                depth: simplerDepth,
                reason: "Inspect real Hubble NGC 1300 evidence side-by-side"
              }
            ]
          : [])
      ].slice(0, 3),
      isOptional: true
    };
  }

  // Mastery ready or steady progression
  const nextMvp =
    mvpModules.find(
      (m) => m.order > (current?.order ?? 0) && !completed.has(m.slug)
    ) ??
    mvpModules.find((m) => !completed.has(m.slug) && m.slug !== input.currentModuleSlug) ??
    mvpModules.find((m) => !completed.has(m.slug)) ??
    mvpModules[mvpModules.length - 1]!;

  const suggestedDepth = showsMastery ? stepUpDepth(input.depth) : input.depth;
  const signal: LearningSignal = showsMastery ? "mastery_ready" : "steady_progress";
  const variation: AdaptiveActivityVariation = showsMastery
    ? "evidence_comparison"
    : attempted.has(nextMvp.slug)
      ? "free_explore"
      : "guided_example";

  return {
    recommendedModuleSlug: nextMvp.slug,
    recommendedTitle: nextMvp.title,
    suggestedDepth,
    suggestedActivityVariation: variation,
    interpretedSignal: signal,
    rationale:
      nextMvp.slug === input.currentModuleSlug
        ? "You have completed all five Challenge-ready MVP modules—feel free to investigate NGC 1300 further or explore another depth."
        : showsMastery
          ? `Strong evidence check! Step up to ${suggestedDepth} depth in "${nextMvp.title}" to investigate authentic Hubble observations.`
          : `Continues naturally from "${current?.title ?? "your current step"}" toward authentic Hubble NGC 1300 evidence interpretation.`,
    suggestedPrompt: nextMvp.depths[suggestedDepth].guidedPrompts[0] ?? nextMvp.subtitle,
    alternatives: buildAlternatives(mvpModules, nextMvp.slug, input.depth),
    isOptional: true
  };
}

function buildAlternatives(
  candidates: CurriculumModule[],
  excludeSlug: string,
  depth: ExplanationDepth
): AdaptiveAlternative[] {
  return candidates
    .filter((m) => m.slug !== excludeSlug)
    .slice(0, 2)
    .map((m) => ({
      moduleSlug: m.slug,
      title: m.title,
      depth,
      reason: m.subtitle
    }));
}

function findModuleByTopic(
  candidates: CurriculumModule[],
  topic: string
): CurriculumModule | undefined {
  if (topic.includes("draw") || topic.includes("sketch") || topic.includes("studio")) {
    return candidates.find((m) => m.slug === "galaxy-drawing-studio");
  }
  if (topic.includes("bar") || topic.includes("elliptical") || topic.includes("shape")) {
    return candidates.find((m) => m.slug === "meet-the-galaxies");
  }
  if (topic.includes("filter") || topic.includes("telescope") || topic.includes("spike")) {
    return candidates.find((m) => m.slug === "astronomical-observer");
  }
  if (topic.includes("ngc") || topic.includes("1300") || topic.includes("dust") || topic.includes("knot")) {
    return candidates.find((m) => m.slug === "read-galaxy-image");
  }
  if (topic.includes("evidence") || topic.includes("interpret") || topic.includes("uncertain")) {
    return candidates.find((m) => m.slug === "observation-vs-interpretation");
  }
  return undefined;
}

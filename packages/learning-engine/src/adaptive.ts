import { getModuleBySlug, modules } from "@academy/content";
import type { CurriculumModule, ExplanationDepth } from "@academy/contracts";

export interface AdaptiveRecommendation {
  recommendedModuleSlug: string;
  recommendedTitle: string;
  suggestedDepth: ExplanationDepth;
  rationale: string;
  suggestedPrompt: string;
  isOptional: true;
}

/**
 * Recommends a transparent, optional, overridable next step grounded in reviewed curriculum.
 */
export function recommendNextStep(input: {
  currentModuleSlug: string;
  depth: ExplanationDepth;
  completedModuleSlugs?: string[] | undefined;
  curiosityTopic?: string | undefined;
}): AdaptiveRecommendation {
  const completed = new Set(input.completedModuleSlugs ?? []);
  const mvpModules = modules.filter((m) => m.status === "mvp_ready");

  if (input.curiosityTopic) {
    const topic = input.curiosityTopic.toLowerCase();
    const topicMatch = findModuleByTopic(mvpModules, topic);
    if (topicMatch) {
      return {
        recommendedModuleSlug: topicMatch.slug,
        recommendedTitle: topicMatch.title,
        suggestedDepth: input.depth,
        rationale: `Matches your curiosity about "${input.curiosityTopic}" within the reviewed Challenge-ready Galaxy path.`,
        suggestedPrompt: topicMatch.depths[input.depth].guidedPrompts[0] ?? topicMatch.subtitle,
        isOptional: true
      };
    }
  }

  const current = getModuleBySlug(input.currentModuleSlug);
  const nextMvp = mvpModules.find(
    (m) => m.order > (current?.order ?? 0) && !completed.has(m.slug)
  ) ?? mvpModules.find((m) => !completed.has(m.slug)) ?? mvpModules[mvpModules.length - 1]!;

  return {
    recommendedModuleSlug: nextMvp.slug,
    recommendedTitle: nextMvp.title,
    suggestedDepth: input.depth,
    rationale:
      nextMvp.slug === input.currentModuleSlug
        ? "You have explored all five Challenge-ready MVP modules—feel free to revisit NGC 1300 or try another depth."
        : `Continues naturally from "${current?.title ?? "your current step"}" toward authentic Hubble NGC 1300 evidence interpretation.`,
    suggestedPrompt: nextMvp.depths[input.depth].guidedPrompts[0] ?? nextMvp.subtitle,
    isOptional: true
  };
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

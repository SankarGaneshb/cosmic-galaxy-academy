import { getCheckById, getCitationById } from "@academy/content";
import type { GroundedCitationRef } from "@academy/contracts";

export interface CheckEvaluationResult {
  checkId: string;
  isEvidenceSupported: boolean;
  feedback: string;
  hint: string;
  uncertaintyAcknowledged: boolean;
  citations: GroundedCitationRef[];
  scoringNote: "Formative learning check only — does not affect Cosmic Galaxy Challenge scoring.";
}

export function evaluateKnowledgeCheck(input: {
  checkId: string;
  selectedOptionId: string;
  uncertaintyNote?: string | undefined;
}): CheckEvaluationResult {
  const check = getCheckById(input.checkId);
  if (!check) {
    throw new Error(`Unknown knowledge check: ${input.checkId}`);
  }

  const option = check.options.find((o) => o.id === input.selectedOptionId);
  if (!option) {
    throw new Error(`Unknown option "${input.selectedOptionId}" for check "${input.checkId}"`);
  }

  const citations: GroundedCitationRef[] = check.citationIds
    .map((id) => getCitationById(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .map((c) => ({ citationId: c.id, title: c.title, url: c.url }));

  return {
    checkId: check.id,
    isEvidenceSupported: option.isEvidenceSupported,
    feedback: option.feedback,
    hint: check.hint,
    uncertaintyAcknowledged: Boolean(input.uncertaintyNote?.trim()),
    citations,
    scoringNote: "Formative learning check only — does not affect Cosmic Galaxy Challenge scoring."
  };
}

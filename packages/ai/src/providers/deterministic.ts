import type { AIProviderAdapter, ExplanationDepth } from "@academy/contracts";

export class DeterministicFallbackProvider implements AIProviderAdapter {
  public readonly name = "deterministic" as const;

  public isConfigured(): boolean {
    return true;
  }

  public async generateGroundedAnswer(input: {
    sanitizedQuestion: string;
    moduleSlug: string;
    depth: ExplanationDepth;
    retrievedChunks: Array<{ id: string; text: string; claimType: string; citationIds: string[] }>;
    provenanceSummary?: string | undefined;
  }) {
    const evidence = input.retrievedChunks
      .filter((c) => c.claimType === "observable_evidence" || c.claimType === "curriculum_concept")
      .map((c) => c.text);

    const interpretations = input.retrievedChunks
      .filter((c) => c.claimType === "scientific_interpretation")
      .map((c) => c.text);

    const uncertaintyNotes = input.retrievedChunks
      .filter((c) => c.claimType === "uncertainty_boundary")
      .map((c) => c.text);

    if (uncertaintyNotes.length === 0) {
      uncertaintyNotes.push(
        "Processed visual images show morphology and relative colour patterns; quantitative mass, redshift, and exact flux require calibrated spectra or FITS data."
      );
    }

    const citedIds = Array.from(
      new Set(input.retrievedChunks.flatMap((c) => c.citationIds))
    );

    const lead = input.retrievedChunks[0]?.text ??
      "Explore the reviewed module notes and Hubble NGC 1300 provenance manifest to compare visible structures with scientific interpretations.";

    const depthPrefix =
      input.depth === "discover"
        ? "In Discover mode: "
        : input.depth === "understand"
          ? "In Understand mode: "
          : "In Investigate mode: ";

    return {
      answer: `${depthPrefix}${lead}`,
      visibleEvidence: evidence.length > 0 ? evidence : [lead],
      interpretations,
      uncertaintyNotes,
      citedIds
    };
  }
}

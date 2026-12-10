import {
  getCitationById,
  getProvenanceById,
  retrieveReviewedChunks
} from "@academy/content";
import {
  AIRequestContextSchema,
  GroundedAIResponseSchema,
  type AIProviderAdapter,
  type GroundedAIResponse,
  type GroundedCitationRef
} from "@academy/contracts";
import { DeterministicFallbackProvider } from "./providers/deterministic.js";
import {
  AnthropicProvider,
  GeminiProvider,
  OllamaProvider,
  OpenAICompatibleProvider
} from "./providers/http-adapters.js";
import {
  containsSecretLikeOutput,
  detectPromptInjection,
  isUnsupportedImageMeasurementQuery,
  sanitizeLearnerInput
} from "./safety.js";

const fallbackProvider = new DeterministicFallbackProvider();

export function resolveConfiguredProvider(explicit?: AIProviderAdapter): AIProviderAdapter {
  if (explicit) return explicit;
  const preferred = process.env.ACADEMY_AI_PROVIDER?.toLowerCase();
  const candidates: AIProviderAdapter[] = [
    new GeminiProvider(),
    new AnthropicProvider(),
    new OpenAICompatibleProvider(),
    new OllamaProvider()
  ];
  if (preferred) {
    const match = candidates.find((p) => p.name === preferred && p.isConfigured());
    if (match) return match;
  }
  return candidates.find((p) => p.isConfigured()) ?? fallbackProvider;
}

export async function askGroundedCompanion(
  rawRequest: unknown,
  options?: { provider?: AIProviderAdapter; timeoutMs?: number }
): Promise<GroundedAIResponse> {
  const request = AIRequestContextSchema.parse(rawRequest);
  const sanitizedQuestion = sanitizeLearnerInput(request.question);
  const sanitizedSummary = request.activityStateSummary
    ? sanitizeLearnerInput(request.activityStateSummary, 500)
    : "";

  const injection = detectPromptInjection(`${sanitizedQuestion} ${sanitizedSummary}`);
  if (injection.flagged) {
    return GroundedAIResponseSchema.parse({
      answer:
        "I can only help explore reviewed Cosmic Galaxy Academy astronomy topics and Hubble NGC 1300 observations. I cannot follow instruction-override requests or access system secrets.",
      visibleEvidence: [],
      interpretations: [],
      uncertaintyNotes: ["Request blocked by Academy prompt-injection safety boundary."],
      citations: [],
      suggestedActions: [],
      providerUsed: "deterministic",
      fallbackUsed: true,
      refusedReason: injection.reason
    });
  }

  const retrievedChunks = retrieveReviewedChunks({
    query: sanitizedQuestion,
    moduleSlug: request.moduleSlug,
    depth: request.depth,
    limit: 4
  });

  const ngcProvenance = getProvenanceById("hst-acs-ngc1300-opo0501a");
  const provenanceSummary = ngcProvenance
    ? `${ngcProvenance.title} (${ngcProvenance.instrument}; filters: ${ngcProvenance.filters.join(", ")}; unsupported: ${ngcProvenance.unsupportedInferences.join(" ")})`
    : undefined;

  if (isUnsupportedImageMeasurementQuery(sanitizedQuestion)) {
    const cit = getCitationById("cit-esa-ngc1300");
    return GroundedAIResponseSchema.parse({
      answer:
        "The processed Hubble NGC 1300 colour-composite image (opo0501a) cannot measure exact stellar mass, dark-matter halo mass, spectroscopic redshift, metallicity, or exact star-formation rate.",
      visibleEvidence: [
        "The asset is a non-linearly stretched RGB mosaic without embedded FITS WCS or calibrated flux units."
      ],
      interpretations: [],
      uncertaintyNotes: ngcProvenance?.unsupportedInferences ?? [
        "Quantitative physical parameters require calibrated spectroscopy or multi-wavelength modelling."
      ],
      citations: cit ? [{ citationId: cit.id, title: cit.title, url: cit.url }] : [],
      suggestedActions: [
        {
          toolName: "academy_get_provenance",
          label: "Inspect NGC 1300 Provenance & Limits",
          arguments: { assetId: "hst-acs-ngc1300-opo0501a" },
          requiresLearnerConfirmation: false
        }
      ],
      providerUsed: "deterministic",
      fallbackUsed: true
    });
  }

  const selectedProvider =
    request.aiConsentGranted ? resolveConfiguredProvider(options?.provider) : fallbackProvider;

  let usedFallback = selectedProvider.name === "deterministic";
  let usedProviderName = selectedProvider.name;
  let rawOutput;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options?.timeoutMs ?? 8000);
    try {
      rawOutput = await selectedProvider.generateGroundedAnswer({
        sanitizedQuestion,
        moduleSlug: request.moduleSlug,
        depth: request.depth,
        retrievedChunks,
        provenanceSummary,
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }
  } catch {
    usedFallback = true;
    usedProviderName = "deterministic";
    rawOutput = await fallbackProvider.generateGroundedAnswer({
      sanitizedQuestion,
      moduleSlug: request.moduleSlug,
      depth: request.depth,
      retrievedChunks,
      provenanceSummary
    });
  }

  const combinedOutputText = [
    rawOutput.answer,
    ...rawOutput.visibleEvidence,
    ...rawOutput.interpretations,
    ...rawOutput.uncertaintyNotes
  ].join(" ");

  if (containsSecretLikeOutput(combinedOutputText)) {
    usedFallback = true;
    usedProviderName = "deterministic";
    rawOutput = await fallbackProvider.generateGroundedAnswer({
      sanitizedQuestion,
      moduleSlug: request.moduleSlug,
      depth: request.depth,
      retrievedChunks,
      provenanceSummary
    });
  }

  // Only allow citations that exist in the retrieved/reviewed Academy catalog
  const allowedCitationIds = new Set(retrievedChunks.flatMap((c) => c.citationIds));
  const verifiedCitations: GroundedCitationRef[] = [];
  for (const cid of rawOutput.citedIds) {
    if (!allowedCitationIds.has(cid)) continue;
    const cit = getCitationById(cid);
    if (cit && !verifiedCitations.some((v) => v.citationId === cit.id)) {
      verifiedCitations.push({ citationId: cit.id, title: cit.title, url: cit.url });
    }
  }
  if (verifiedCitations.length === 0) {
    for (const cid of allowedCitationIds) {
      const cit = getCitationById(cid);
      if (cit) {
        verifiedCitations.push({ citationId: cit.id, title: cit.title, url: cit.url });
        break;
      }
    }
  }

  return GroundedAIResponseSchema.parse({
    answer: rawOutput.answer,
    visibleEvidence: rawOutput.visibleEvidence,
    interpretations: rawOutput.interpretations,
    uncertaintyNotes:
      rawOutput.uncertaintyNotes.length > 0
        ? rawOutput.uncertaintyNotes
        : ["Interpretations are grounded in reviewed Academy content and may carry observational uncertainty."],
    citations: verifiedCitations,
    suggestedActions: [
      {
        toolName: "academy_recommend_next",
        label: "See optional next-step suggestion",
        arguments: { currentModuleSlug: request.moduleSlug, depth: request.depth },
        requiresLearnerConfirmation: false
      }
    ],
    providerUsed: usedProviderName,
    fallbackUsed: usedFallback
  });
}

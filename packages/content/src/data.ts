import {
  CitationSchema,
  ContentChunkSchema,
  CurriculumModuleSchema,
  JourneySchema,
  KnowledgeCheckSchema,
  MediaAssetProvenanceSchema,
  type Citation,
  type ContentChunk,
  type CurriculumModule,
  type Journey,
  type KnowledgeCheck,
  type MediaAssetProvenance
} from "@academy/contracts";
import { z } from "zod";
import citationsRaw from "../data/citations.json" with { type: "json" };
import mediaProvenanceRaw from "../data/media-provenance.json" with { type: "json" };
import journeyRaw from "../data/journey.json" with { type: "json" };
import modulesRaw from "../data/modules.json" with { type: "json" };
import checksRaw from "../data/checks.json" with { type: "json" };
import chunksRaw from "../data/chunks.json" with { type: "json" };

export const citations: Citation[] = z.array(CitationSchema).parse(citationsRaw);
export const mediaProvenance: MediaAssetProvenance[] = z
  .array(MediaAssetProvenanceSchema)
  .parse(mediaProvenanceRaw);
export const journey: Journey = JourneySchema.parse(journeyRaw);
export const modules: CurriculumModule[] = z
  .array(CurriculumModuleSchema)
  .parse(modulesRaw);
export const checks: KnowledgeCheck[] = z
  .array(KnowledgeCheckSchema)
  .parse(checksRaw);
export const chunks: ContentChunk[] = z
  .array(ContentChunkSchema)
  .parse(chunksRaw);

export function getModuleBySlug(slug: string): CurriculumModule | undefined {
  return modules.find((m) => m.slug === slug);
}

export function getCitationById(id: string): Citation | undefined {
  return citations.find((c) => c.id === id);
}

export function getProvenanceById(id: string): MediaAssetProvenance | undefined {
  return mediaProvenance.find((p) => p.id === id);
}

export function getChecksForModule(moduleSlug: string): KnowledgeCheck[] {
  return checks.filter((c) => c.moduleSlug === moduleSlug);
}

export function getCheckById(checkId: string): KnowledgeCheck | undefined {
  return checks.find((c) => c.id === checkId);
}

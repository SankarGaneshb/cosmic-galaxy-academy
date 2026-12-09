import type { ContentChunk, ExplanationDepth } from "@academy/contracts";
import { chunks } from "./data.js";

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

export interface RetrievalQuery {
  query: string;
  moduleSlug?: string;
  depth?: ExplanationDepth;
  limit?: number;
}

/**
 * Deterministic in-memory BM25-inspired + module/tag retriever over reviewed Academy chunks.
 */
export function retrieveReviewedChunks(input: RetrievalQuery): ContentChunk[] {
  const limit = input.limit ?? 4;
  const queryTokens = tokenize(input.query);

  const scored = chunks.map((chunk) => {
    const docTokens = tokenize(`${chunk.text} ${chunk.tags.join(" ")} ${chunk.moduleSlug}`);
    const freqMap = new Map<string, number>();
    for (const token of docTokens) {
      freqMap.set(token, (freqMap.get(token) ?? 0) + 1);
    }

    let score = 0;
    for (const qt of queryTokens) {
      const tf = freqMap.get(qt) ?? 0;
      if (tf > 0) {
        score += 1 + Math.log(1 + tf);
      }
    }

    if (input.moduleSlug && chunk.moduleSlug === input.moduleSlug) {
      score += 1.5;
    }
    if (input.depth && chunk.depth === input.depth) {
      score += 0.5;
    }

    return { chunk, score };
  });

  return scored
    .sort((a, b) => b.score - a.score || a.chunk.id.localeCompare(b.chunk.id))
    .slice(0, limit)
    .map((item) => item.chunk);
}

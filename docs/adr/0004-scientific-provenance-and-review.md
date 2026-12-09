# ADR 0004: Scientific Provenance and Human Content-Review Standards

## Status
Accepted

## Context
AI explanations and astronomy activities must never present unsupported claims, fabricated image features, or illustrations as authentic observations.

## Decision
1. Every media asset carries a `MediaAssetProvenance` record specifying `contentKind` (`illustration` | `simulation` | `authentic_observation`), instrument, filters, licence, required credit, known artefacts, and unsupported inferences.
2. Every factual curriculum chunk references verified `citationId`s in `packages/content`.
3. `pnpm validate:content` enforces schema and citation integrity in CI.

## Consequences
All AI answers and UI views can reliably separate visible evidence from interpretation and uncertainty.

# Contributing to Cosmic Galaxy Academy

Thank you for helping make astronomy understandable and explorable for everyone!

## Development Workflow

1. Install dependencies with `pnpm install`.
2. Make changes in the relevant `packages/*` or `apps/*` workspace.
3. Run all local verification gates before opening a PR:
   - `pnpm lint`
   - `pnpm typecheck`
   - `pnpm validate:content`
   - `pnpm test`
   - `pnpm test:eval`
   - `pnpm test:conformance`
   - `pnpm build`

## Scientific Content & Provenance Standards

- Every factual claim in `packages/content` must reference a verified `citationId` in `citations.json`.
- Every media asset must include full provenance metadata (source, licence, credit, instrument, filters, known artefacts, and unsupported inferences) and distinguish `illustration`, `simulation`, and `authentic_observation`.
- Consequential scientific edits require human astronomy reviewer sign-off.

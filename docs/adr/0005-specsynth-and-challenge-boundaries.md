# ADR 0005: Specsynth and Cosmic Galaxy Challenge Boundaries

## Status
Accepted

## Context
Cosmic Galaxy Academy is an independent learning product. It prepares learners for concepts relevant to Cosmic Galaxy Challenge Mission 001 (NGC 1300) and aligns with the Perandam-Ψ vision, without runtime coupling.

## Decision
1. **Specsynth / Perandam-Ψ (`#22`)**: Live scientific-compute services are explicitly deferred from MVP. No shared database or runtime dependency exists.
2. **Cosmic Galaxy Challenge (`#16`)**: The Academy provides a Challenge-ready learning path and NGC 1300 observation activity, but never scores, gates, or accesses Challenge participant databases.

## Consequences
The Academy deploys, operates, and degrades independently of external compute or Challenge infrastructure.

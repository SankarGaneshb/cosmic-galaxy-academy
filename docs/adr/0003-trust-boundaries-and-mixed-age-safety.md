# ADR 0003: MCP Trust Boundaries and Mixed-Age Safety

## Status
Accepted

## Context
Cosmic Galaxy Academy serves mixed-age learners, including minors, in both MCP hosts and web browsers.

## Decision
1. **No registration required**: Guest-first local persistence with explicit reset and JSON export.
2. **Allow-listed MCP tools**: Read-only tools are separated from bounded activity-state tools; zero shell, filesystem, or arbitrary network tools are exposed.
3. **Server-side secrets**: AI provider credentials never enter browser or `ui://` bundles.
4. **Prompt-injection & output validation**: Learner inputs and external metadata are sanitized; AI outputs are checked against retrieved `citationId`s and restricted to allow-listed actions.
5. **No social/ranking pressure**: No public profiles, messaging, or leaderboards in MVP.

## Consequences
Untrusted inputs or host environments cannot exfiltrate credentials, mutate host filesystems, or expose minors to unmoderated social interactions.

# ADR 0001: Co-Equal MCP UI and Standalone Web Surfaces

## Status
Accepted

## Context
Perandam – Cosmic Galaxy Academy Ψ must deliver an AI-first, MCP UI-centric interactive learning experience in compatible MCP hosts while also providing a complete, first-class standalone web experience (not merely a degraded fallback).

## Decision
1. All domain UI components (Galaxy Drawing Studio, NGC 1300 Observation Explorer, Lesson View, AI Companion, Knowledge Checks) live in `packages/ui` with zero host-specific assumptions.
2. `packages/mcp-ui` wraps those components with `@modelcontextprotocol/ext-apps` (`ui://academy/*`) into four focused, self-contained HTML bundles.
3. `apps/web` renders the exact same components in a Next.js App Router web application with full routing, local guest persistence, and server-side AI API routes.
4. `apps/mcp-server` exposes versioned (`v1`) MCP tools and `ui://` resources over both `stdio` and `Streamable HTTP`.

## Consequences
Learners get identical scientific rigor, accessibility, and interactive capabilities whether they enter via an MCP host or directly in a web browser.

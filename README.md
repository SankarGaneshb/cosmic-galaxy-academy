# Perandam – Cosmic Galaxy Academy Ψ

> *"An open, AI-first learning and research community where anyone can explore the universe, develop scientific curiosity, collaborate with others and grow from a beginner into an informed contributor to discovery."*

**Cosmic Galaxy Academy – Powered by Perandam Ψ** is an **AI-first, MCP UI-centric, interactive adaptive learning platform** with a **co-equal standalone web experience**. Both surfaces share the same reviewed astronomy curriculum, adaptive learning engine, provider-neutral AI orchestration, and accessible React domain components.

## Core Principles

- **Co-Equal Primary Surfaces**: Interactive learning experiences run natively as `@modelcontextprotocol/ext-apps` (`ui://`) resources in compatible MCP hosts **and** as a full-featured standalone Next.js web application.
- **Provider-Neutral AI & Graceful Degradation**: Supports Gemini, Anthropic, OpenAI-compatible, and local Ollama adapters behind a single typed interface, with a built-in deterministic static-content fallback that works with zero API keys.
- **Learner Agency & Adaptive Depth**: Learners control explanation depth (`Discover`, `Understand`, `Investigate`) and pace at any time—never assigned permanent ability or age labels.
- **Evidence First**: Authentic telescope observations (starting with **Hubble ACS/WFC NGC 1300**, `opo0501a`) are clearly distinguished from illustrations and simulations, separating visible evidence from interpretation and uncertainty.
- **Guest-First & Mixed-Age Safe**: Zero registration required; local-first progress with export/reset; strict AI data minimisation; no public profiles, leaderboards, or destructive tools.
- **Independent Boundaries**: No mandatory runtime coupling to any single AI host, model vendor, **Specsynth/Perandam-Ψ** scientific compute, or **Cosmic Galaxy Challenge** scoring services.

## Architecture

- `apps/web` — Standalone Next.js App Router web application (`/`, `/journey`, `/modules/[slug]`, `/studio`, `/observe/ngc-1300`, `/checks/[moduleSlug]`, `/privacy`).
- `apps/mcp-server` — Versioned (`v1`) Academy MCP server supporting `stdio` and `Streamable HTTP` (`/mcp`, `/healthz`).
- `packages/contracts` — Shared Zod schemas and TypeScript contracts for curriculum, provenance, AI grounding, and MCP tools/resources.
- `packages/content` — Reviewed curriculum (5 Challenge-ready MVP modules + staged Module 6), Hubble NGC 1300 provenance & image asset, and deterministic BM25 retriever.
- `packages/learning-engine` — Adaptive path recommendations, deterministic formative checks, and guest-first local state.
- `packages/ai` — Provider-neutral AI orchestrator, prompt-injection & citation guardrails, and deterministic fallback.
- `packages/ui` — Accessible React domain components (Galaxy Drawing Studio, NGC 1300 Observation Explorer, Lesson View, AI Companion, Knowledge Checks) and design tokens.
- `packages/mcp-ui` — Four Vite single-file `@modelcontextprotocol/ext-apps` `ui://` HTML bundles.
- `packages/eval` — AI grounding regression, adversarial prompt-injection, and MCP Apps host-conformance test suites.

## Local Setup

```bash
corepack enable
pnpm install
pnpm validate:content
pnpm test
pnpm build
```

### Running Locally

- **Standalone Web App**: `pnpm dev:web` (http://localhost:3000)
- **MCP Server (Streamable HTTP)**: `pnpm dev:mcp` (http://localhost:3001/mcp, health at `/healthz`)
- **MCP Server (stdio)**: `pnpm mcp:stdio`

### Optional AI Provider Configuration

Without any environment variables, the Academy runs in **Deterministic Grounded Fallback** mode. To enable a live server-side AI provider, configure one of:

- `ACADEMY_AI_PROVIDER=gemini` + `GEMINI_API_KEY=...`
- `ACADEMY_AI_PROVIDER=anthropic` + `ANTHROPIC_API_KEY=...`
- `ACADEMY_AI_PROVIDER=openai` + `OPENAI_API_KEY=...` (+ optional `OPENAI_BASE_URL`)
- `ACADEMY_AI_PROVIDER=ollama` + `OLLAMA_BASE_URL=http://localhost:11434` + `OLLAMA_MODEL=...`

# Deployment, Observability, and Recovery Guide (Issue #14)

## Independent Services
- **`apps/web`** (Next.js App Router, port `3000`): Standalone web experience and `/api/companion`, `/api/health`.
- **`apps/mcp-server`** (Node Streamable HTTP & stdio, port `3001`): Versioned Academy MCP server exposing `/mcp`, `/healthz`, and `ui://academy/*` resources.

## Health Checks & Telemetry
- Web health: `GET /api/health`
- MCP HTTP health: `GET /healthz`
- Structured JSON logs record event names, service name, and latency/error status without logging learner prompts or PII.

## Graceful Degradation & Rollback
- If any external AI provider (`GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `OLLAMA_BASE_URL`) is unavailable or rate-limited, `packages/ai` automatically fails over to `DeterministicFallbackProvider` using reviewed `packages/content` chunks.
- Both services are stateless in MVP and can be rolled back independently via container image tags.

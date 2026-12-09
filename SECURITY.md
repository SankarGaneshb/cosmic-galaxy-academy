# Security & Mixed-Age Safeguarding Policy

## Trust Boundaries

- **MCP Tools**: All Academy MCP tools are schema-validated via Zod, strictly bounded, and include zero shell, filesystem-write, or arbitrary network capabilities.
- **Server-Side Secrets**: AI provider API keys reside exclusively on the server (`apps/web` API routes and `apps/mcp-server`). They are never exposed to `packages/mcp-ui` or browser bundles.
- **Untrusted Input & Prompt Injection**: Learner input and external metadata are sanitized before prompt assembly, and AI outputs are validated against retrieved curriculum citations.
- **Guest-First Privacy**: No registration or PII is required. Progress is stored locally in the learner's browser or ephemeral MCP session and can be exported or reset at any time.

## Reporting a Vulnerability

Please report security or child-safety concerns privately to the repository maintainers via GitHub Security Advisories rather than opening a public issue.

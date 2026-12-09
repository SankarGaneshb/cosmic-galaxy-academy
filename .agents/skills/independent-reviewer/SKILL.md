---
name: independent-reviewer
description: >-
  Read-only, context-isolated Independent Reviewer Gate for Perandam – Cosmic Galaxy Academy Ψ.
  Enforces Dual-Tier Review Routing (INTERNAL REVIEW vs. EXTERNAL REVIEW [Sanitized]),
  P0/P1/P2 adversarial audit checks, Independent Boundary & Guest-First compliance, and strict
  3rd-party secret/sensitivity redaction before any external sharing.
---

# Independent Reviewer Gate (Internal vs. External)

This skill defines Cosmic Galaxy Academy's **Dual-Tier Review Protocol**. Always execute **Tier 1 (Internal Independent Review)** via a **read-only, context-isolated subagent** (`EnableWriteTools=false`) before committing or preparing any external review summary.

---

## 1. Dual-Tier Routing Policy

### Tier 1 — INTERNAL REVIEW (Default, Fast Inner Loop)
Handled completely by the internal read-only Reviewer Subagent + automated CI/test suites:
- Code quality, TypeScript type safety (`pnpm typecheck`), linting (`pnpm lint`), and workspace build (`pnpm build`)
- Unit, integration, and regression test coverage (`pnpm test`)
- Curriculum & asset validation (`pnpm validate:content`), AI grounding & adversarial prompt-injection tests (`pnpm test:eval`), and MCP Apps host-conformance (`pnpm test:conformance`)
- Co-equal primary surface parity (`apps/web` standalone Next.js app vs. `packages/mcp-ui` `ui://` bundles & `apps/mcp-server`) and shared `packages/contracts` Zod schemas
- Guest-first & mixed-age safety invariants: zero registration required, local-first progress with export/reset, strict AI data minimisation, and no public profiles, leaderboards, or destructive tools
- Independent boundary compliance: no mandatory runtime coupling to any single AI host, model vendor, **Specsynth/Perandam-Ψ** scientific compute, or **Cosmic Galaxy Challenge** scoring services

### Tier 2 — EXTERNAL REVIEW [Sanitized] (Milestone Gate Only)
Reserved **only** for milestone boundaries or changes requiring external authority (never per-commit round trips):
1. **Astronomy Curriculum & Observation Provenance:** Scientific accuracy of `packages/content` modules, authentic telescope provenance (e.g., Hubble ACS/WFC NGC 1300, `opo0501a`), and clear separation of visible evidence from interpretation and uncertainty.
2. **AI Safety & Safeguarding Design:** Changes to `packages/ai` prompt-injection/citation guardrails, deterministic fallback behavior, or mixed-age privacy/safeguarding boundaries.
3. **Breaking Public Contracts & MCP Interface Milestones:** Breaking changes to `packages/contracts` Zod schemas or `apps/mcp-server` (`v1`) / `@modelcontextprotocol/ext-apps` (`ui://`) tools and resources.

---

## 2. Mandatory 3rd-Party Secret & Sensitivity Redaction Gate

> [!CAUTION]
> **NEVER reveal secure or sensitive information to any 3rd party.**
> Before preparing ANY summary, PR note, or question for external review, audit the content and BLOCK if any of the following appear:
> - **Secrets, Keys & Tokens:** `.env` files, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, bearer tokens, session secrets, API/cloud credentials, or private keys.
> - **PII & Learner Data:** Any learner transcripts, emails, usernames, IP addresses, or personal identifiers.
> - **Local Host Details:** Absolute local filesystem paths (e.g., `C:\Users\...`, `/home/...`), internal hostnames, or local machine identifiers.
> - **Unpatched Vulnerability Exploits:** Route security vulnerabilities privately (e.g., GitHub Private Security Advisory) rather than public issues or third-party chats.
>
> **Allowed Externally:** Public commit SHAs / GitHub PR diffs, sanitized synthetic test fixtures, public CI run links, and redacted contract/architecture docs.

---

## 3. Read-Only Subagent Audit Checklist

When invoked as the Internal Independent Reviewer (`academy-reviewer`):
1. **Inspect Actual Evidence Only:** Read `git status`, `git diff`, modified files, and observed `pnpm` test/build/eval outputs. Do NOT rely on the implementer's claims or explanations.
2. **Adversarial Bypass Hunt:** Attempt to break schema validation (`packages/contracts`), prompt-injection/citation guardrails (`packages/ai`), deterministic fallback without API keys, or guest-first/local-only privacy invariants (e.g., unexpected network calls, telemetry, or PII persistence).
3. **Boundary & Surface Parity Check:** Verify zero mandatory runtime coupling to Specsynth or Cosmic Galaxy Challenge, and confirm `apps/web` and `apps/mcp-server` / `packages/mcp-ui` remain co-equal.
4. **Report Format:**
   - **Review Tier:** `INTERNAL REVIEW` (and whether `EXTERNAL REVIEW [Sanitized]` is recommended at milestone boundary: `INTERNAL_ONLY` | `EXTERNAL_ELIGIBLE_REDACTED`)
   - **Findings:** Classified as `P0` (Critical/Security/Correctness), `P1` (Major/Contract/Parity), or `P2` (Minor/Docs/Tests), each with exact `file:line`, observed evidence, and expected fix.
   - **Redaction Check:** `PASS (zero secrets/PII/local paths)` or `BLOCKED (reason)`.
   - **Verdict:** `APPROVE` or `REQUEST_CHANGES`.

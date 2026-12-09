# ADR 0002: Provider-Neutral AI Orchestration and Graceful Degradation

## Status
Accepted

## Context
The Academy must never depend on a single AI host or model vendor, and core learning must continue seamlessly when no API key is configured or when a provider experiences outages or rate limits.

## Decision
1. `packages/ai` defines a typed `AIProviderAdapter` interface.
2. Built-in `DeterministicFallbackProvider` uses the in-memory BM25 retriever over reviewed `packages/content` chunks and structured templates to answer questions with citations and evidence-vs-interpretation separation.
3. Optional server-side adapters (`GeminiProvider`, `AnthropicProvider`, `OpenAICompatibleProvider`, `OllamaProvider`) plug into the same orchestrator with timeouts, retries, and automatic failover to the deterministic fallback.

## Consequences
CI evaluations, local development, and offline/outage scenarios work deterministically with zero external credentials.

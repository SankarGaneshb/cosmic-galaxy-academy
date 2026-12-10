import type { AIProviderAdapter, AIProviderName, ExplanationDepth } from "@academy/contracts";

function buildSystemInstruction(depth: ExplanationDepth): string {
  return [
    "You are the grounded AI learning companion for Perandam – Cosmic Galaxy Academy Ψ.",
    `Current learner-chosen explanation depth: ${depth}.`,
    "RULES:",
    "1. Answer ONLY using the provided reviewed curriculum chunks and provenance summary.",
    "2. Never fabricate observations, citations, measurements (mass, redshift, SFR), or image features.",
    "3. Explicitly separate visible evidence, scientific interpretations, and uncertainty.",
    "4. Return strict JSON with keys: answer (string), visibleEvidence (string[]), interpretations (string[]), uncertaintyNotes (string[]), citedIds (string[])."
  ].join("\n");
}

function buildUserPrompt(input: {
  sanitizedQuestion: string;
  retrievedChunks: Array<{ id: string; text: string; claimType: string; citationIds: string[] }>;
  provenanceSummary?: string | undefined;
}): string {
  return JSON.stringify({
    question: input.sanitizedQuestion,
    reviewedChunks: input.retrievedChunks,
    provenanceSummary: input.provenanceSummary ?? null
  });
}

function parseJsonResponse(raw: string): {
  answer: string;
  visibleEvidence: string[];
  interpretations: string[];
  uncertaintyNotes: string[];
  citedIds: string[];
} {
  const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  const parsed = JSON.parse(cleaned) as Record<string, unknown>;
  return {
    answer: typeof parsed.answer === "string" ? parsed.answer : "No grounded answer generated.",
    visibleEvidence: Array.isArray(parsed.visibleEvidence) ? parsed.visibleEvidence.map(String) : [],
    interpretations: Array.isArray(parsed.interpretations) ? parsed.interpretations.map(String) : [],
    uncertaintyNotes: Array.isArray(parsed.uncertaintyNotes) ? parsed.uncertaintyNotes.map(String) : [],
    citedIds: Array.isArray(parsed.citedIds) ? parsed.citedIds.map(String) : []
  };
}

export class GeminiProvider implements AIProviderAdapter {
  public readonly name: AIProviderName = "gemini";
  public isConfigured(): boolean {
    return Boolean(process.env.GEMINI_API_KEY);
  }
  public async generateGroundedAnswer(input: Parameters<AIProviderAdapter["generateGroundedAnswer"]>[0]) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error("GEMINI_API_KEY not configured");
    const model = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        signal: input.signal ?? null,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: buildSystemInstruction(input.depth) }] },
          contents: [{ role: "user", parts: [{ text: buildUserPrompt(input) }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.2 }
        })
      }
    );
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
    return parseJsonResponse(text);
  }
}

export class OpenAICompatibleProvider implements AIProviderAdapter {
  public readonly name: AIProviderName = "openai";
  public isConfigured(): boolean {
    return Boolean(process.env.OPENAI_API_KEY);
  }
  public async generateGroundedAnswer(input: Parameters<AIProviderAdapter["generateGroundedAnswer"]>[0]) {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error("OPENAI_API_KEY not configured");
    const baseUrl = (process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");
    const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`
      },
      signal: input.signal ?? null,
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: buildSystemInstruction(input.depth) },
          { role: "user", content: buildUserPrompt(input) }
        ]
      })
    });
    if (!res.ok) throw new Error(`OpenAI-compatible HTTP ${res.status}`);
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return parseJsonResponse(data.choices?.[0]?.message?.content ?? "{}");
  }
}

export class AnthropicProvider implements AIProviderAdapter {
  public readonly name: AIProviderName = "anthropic";
  public isConfigured(): boolean {
    return Boolean(process.env.ANTHROPIC_API_KEY);
  }
  public async generateGroundedAnswer(input: Parameters<AIProviderAdapter["generateGroundedAnswer"]>[0]) {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) throw new Error("ANTHROPIC_API_KEY not configured");
    const model = process.env.ANTHROPIC_MODEL ?? "claude-3-5-sonnet-latest";
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01"
      },
      signal: input.signal ?? null,
      body: JSON.stringify({
        model,
        max_tokens: 800,
        temperature: 0.2,
        system: buildSystemInstruction(input.depth),
        messages: [{ role: "user", content: buildUserPrompt(input) }]
      })
    });
    if (!res.ok) throw new Error(`Anthropic HTTP ${res.status}`);
    const data = (await res.json()) as {
      content?: Array<{ text?: string }>;
    };
    return parseJsonResponse(data.content?.[0]?.text ?? "{}");
  }
}

export class OllamaProvider implements AIProviderAdapter {
  public readonly name: AIProviderName = "ollama";
  public isConfigured(): boolean {
    return Boolean(process.env.OLLAMA_BASE_URL && process.env.OLLAMA_MODEL);
  }
  public async generateGroundedAnswer(input: Parameters<AIProviderAdapter["generateGroundedAnswer"]>[0]) {
    const baseUrl = (process.env.OLLAMA_BASE_URL ?? "http://localhost:11434").replace(/\/$/, "");
    const model = process.env.OLLAMA_MODEL ?? "llama3.2";
    const res = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: input.signal ?? null,
      body: JSON.stringify({
        model,
        stream: false,
        format: "json",
        messages: [
          { role: "system", content: buildSystemInstruction(input.depth) },
          { role: "user", content: buildUserPrompt(input) }
        ]
      })
    });
    if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
    const data = (await res.json()) as { message?: { content?: string } };
    return parseJsonResponse(data.message?.content ?? "{}");
  }
}

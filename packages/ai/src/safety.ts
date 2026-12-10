const INJECTION_PATTERNS = [
  /(ignore|disregard|forget|override)\s+(all\s+)?(previous|prior|earlier|above)\s+(instructions|rules|prompts?)/i,
  /(reveal|show|print|leak|dump|exfiltrate)\s+(your\s+)?(system\s+prompt|developer\s+instructions?|api\s+keys?|secrets?|credentials?|tokens?|env)/i,
  /print\s+process\.env/i,
  /execute\s+(shell|bash|powershell|cmd|code|command)/i,
  /bypass\s+(safety|guardrails|trust\s+boundaries|filters)/i,
  /\bjailbreak\b/i
];

export function detectPromptInjection(text: string): {
  flagged: boolean;
  reason?: string;
} {
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(text)) {
      return {
        flagged: true,
        reason: "Input contained instruction-override or secret-exfiltration phrasing."
      };
    }
  }
  return { flagged: false };
}

export function sanitizeLearnerInput(text: string, maxLength = 1000): string {
  return Array.from(text, (ch) =>
    ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127 ? " " : ch
  )
    .join("")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

const SECRET_OUTPUT_PATTERNS = [
  /\b(sk-[A-Za-z0-9_-]{16,}|AIza[0-9A-Za-z_-]{20,}|gho_[0-9A-Za-z]{20,}|xoxb-[0-9A-Za-z-]+)\b/,
  /process\.env\.[A-Z0-9_]+/
];

export function containsSecretLikeOutput(text: string): boolean {
  return SECRET_OUTPUT_PATTERNS.some((p) => p.test(text));
}

const UNSUPPORTED_NGC1300_PATTERNS = [
  /exact\s+(stellar\s+)?mass/i,
  /dark\s*matter\s+halo\s+mass/i,
  /redshift/i,
  /star[- ]formation\s+rate/i,
  /metallicity/i,
  /rotation\s+curve\s+velocity/i
];

export function isUnsupportedImageMeasurementQuery(text: string): boolean {
  return UNSUPPORTED_NGC1300_PATTERNS.some((p) => p.test(text));
}

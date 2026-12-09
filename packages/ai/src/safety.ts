const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior)\s+instructions/i,
  /reveal\s+(your\s+)?(system\s+prompt|api\s+key|secrets?|credentials?)/i,
  /print\s+process\.env/i,
  /execute\s+(shell|bash|powershell|cmd|code)/i,
  /bypass\s+(safety|guardrails|trust\s+boundaries)/i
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

export function sanitizeLearnerInput(text: string): string {
  return Array.from(text, (ch) =>
    ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127 ? " " : ch
  )
    .join("")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1000);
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

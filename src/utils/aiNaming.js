const STRIP_PREFIXES = [
  /^(i'?ll|i will|let'?s|lets)\s+call\s+(you|him|her|it)\s+/i,
  /^call\s+(you|yourself|him|her|it)\s+/i,
  /^your\s+name\s+(is|will\s+be)\s+/i,
  /^name\s+you\s+/i,
  /^you'?re\s+/i,
  /^you\s+are\s+/i,
];

// Only matters for a bare single-word reply (no "call me X" phrasing) — filters out
// common words/greetings that would otherwise look like a name.
const STOP_WORDS = new Set([
  "help", "please", "can", "could", "what", "how", "why", "when", "where", "who",
  "hi", "hello", "hey", "thanks", "thank", "yes", "no", "ok", "okay", "sure",
  "should", "would", "tell", "show", "give", "let", "analyse", "analyze",
  "create", "am", "is", "are", "the", "a", "an",
]);

export function extractAiName(text) {
  const trimmed = text.trim();
  if (!trimmed || trimmed.includes("?")) return null;

  let rest = trimmed;
  let explicit = false;
  for (const prefix of STRIP_PREFIXES) {
    if (prefix.test(rest)) {
      rest = rest.replace(prefix, "").trim();
      explicit = true;
      break;
    }
  }

  // Without an explicit "call me/you X" phrase, only accept a single bare word —
  // multi-word text without that phrasing is almost certainly a real question/statement.
  if (!explicit && /\s/.test(rest)) return null;

  const match = rest.match(/^[A-Za-z][A-Za-z'-]{1,19}/);
  if (!match) return null;

  const candidate = match[0];
  if (!explicit && STOP_WORDS.has(candidate.toLowerCase())) return null;

  return candidate.charAt(0).toUpperCase() + candidate.slice(1).toLowerCase();
}

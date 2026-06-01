/**
 * Check whether `token` is a morphological form of `baseWord`.
 * Covers regular English inflections (plural, past tense, progressive, etc.).
 */
export function isWordForm(token: string, baseWord: string): boolean {
  const t = token.toLowerCase().replace(/[^a-z]/g, "");
  const w = baseWord.toLowerCase();

  if (!t || !w) return false;
  if (t === w) return true;

  // Generate plausible inflected forms of the base word
  const forms = new Set<string>();

  // Basic suffixes
  forms.add(w + "s");
  forms.add(w + "es");
  forms.add(w + "ed");
  forms.add(w + "d");
  forms.add(w + "ing");
  forms.add(w + "er");
  forms.add(w + "est");
  forms.add(w + "ly");
  forms.add(w + "ness");
  forms.add(w + "ment");
  forms.add(w + "able");
  forms.add(w + "ful");
  forms.add(w + "less");
  forms.add(w + "tion");
  forms.add(w + "sion");

  // Double last consonant + suffix (run→running, stop→stopped)
  const last = w[w.length - 1];
  if (/[bcdfgklmnprstvz]/.test(last)) {
    forms.add(w + last + "ed");
    forms.add(w + last + "ing");
    forms.add(w + last + "er");
    forms.add(w + last + "est");
  }

  // Drop final -e + suffix (make→making, large→larger)
  if (w.endsWith("e")) {
    const base = w.slice(0, -1);
    forms.add(base + "ing");
    forms.add(base + "ed");
    forms.add(base + "er");
    forms.add(base + "est");
    forms.add(base + "able");
  }

  // -y → -ies/-ied/-ier/-iest/-ily (study→studies, happy→happier)
  if (w.endsWith("y")) {
    const base = w.slice(0, -1);
    forms.add(base + "ies");
    forms.add(base + "ied");
    forms.add(base + "ier");
    forms.add(base + "iest");
    forms.add(base + "ily");
  }

  if (forms.has(t)) return true;

  // Reverse direction: check if the token could be the base of a form
  // e.g., token="running" base="run" → strip "ning", get "run" + doubled consonant
  // Already covered above, but also handle: token shares a long common prefix
  // Heuristic: if base ≥ 4 chars and token starts with the base (minus last char for doubling)
  if (w.length >= 3 && t.startsWith(w)) return true;

  return false;
}

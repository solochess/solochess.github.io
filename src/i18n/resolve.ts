/**
 * Picks the best available language for a list of requested BCP 47 tags, most preferred first
 * (e.g. `navigator.languages`). "pt-BR" matches "pt" when there is no exact "pt-BR" file.
 */
export function pickLanguage(
  requested: readonly string[],
  available: readonly string[],
  fallback = "en",
): string {
  const have = new Map(available.map((code) => [code.toLowerCase(), code]));
  for (const tag of requested) {
    const lower = tag.toLowerCase();
    const exact = have.get(lower);
    if (exact) return exact;
    const base = have.get(lower.split("-")[0] ?? "");
    if (base) return base;
  }
  return fallback;
}

/** Replaces `{name}` placeholders. Unknown placeholders are left as they are. */
export function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

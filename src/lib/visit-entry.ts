/**
 * Where this tab's visit began: the landing page and what sent the visitor.
 *
 * Kept in sessionStorage for this tab only — no cookies, no identifiers.
 * Whoever asks first records it. The property page's view event runs before the
 * click tracker in the layout, so when only the tracker wrote the entry, every
 * landing view was saved with no source.
 */

const KEY = "ih_entry";

export interface VisitEntry {
  landing_path?: string;
  source?: string;
}

/** "google", "facebook", "direct", or the referring host. utm_source wins. */
function sourceOf(): string {
  try {
    const utm = new URLSearchParams(location.search).get("utm_source");
    if (utm) return utm.slice(0, 100);
    if (!document.referrer) return "direct";
    const host = new URL(document.referrer).hostname.replace(/^www\./, "");
    if (host === location.hostname.replace(/^www\./, "")) return "internal";
    const known = host.match(/(google|bing|yahoo|duckduckgo|facebook|instagram|line|chatgpt|openai|perplexity)/);
    return known ? known[1] : host;
  } catch {
    return "unknown";
  }
}

/** The visit's entry, recorded on the first call in this tab. */
export function visitEntry(): VisitEntry {
  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved) return JSON.parse(saved);
    const entry = { landing_path: location.pathname, source: sourceOf() };
    sessionStorage.setItem(KEY, JSON.stringify(entry));
    return entry;
  } catch {
    // Storage blocked: events still count, without a landing page or source.
    return {};
  }
}

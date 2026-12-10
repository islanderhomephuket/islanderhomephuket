/**
 * Page events — views, gallery use, form submits — one row each in
 * `page_events` (supabase/migrations/2026-12-10-page-events.sql).
 *
 * Same rules as the contact-click tracker: no cookies, no IP, no identifiers,
 * so no consent banner. Contact-button clicks stay in `contact_clicks`.
 */

export type PageEvent =
  | "view"
  | "gallery_open"
  | "gallery_photos_3"
  | "enquiry_submit"
  | "viewing_submit";

function entrySource(): string | null {
  try {
    return JSON.parse(sessionStorage.getItem("ih_entry") ?? "{}").source ?? null;
  } catch {
    return null;
  }
}

export function trackEvent(event: PageEvent): void {
  try {
    const body = JSON.stringify({
      event,
      path: location.pathname,
      property_ref:
        document.querySelector<HTMLElement>("[data-listing-intent]")?.dataset.listingRef ?? null,
      source: entrySource(),
      device: matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop",
    });
    if (!navigator.sendBeacon?.("/api/event", new Blob([body], { type: "text/plain" }))) {
      void fetch("/api/event", { method: "POST", body, keepalive: true });
    }
  } catch {
    /* tracking must never break the page */
  }
}

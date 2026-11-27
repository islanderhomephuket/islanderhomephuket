/**
 * `/rent/monthly` — rentals grouped by lease term rather than by area, type or
 * budget. (Pets have their own page, `/rent/pet-friendly`, in amenity-pages.ts.)
 *
 * Both exist because of where enquiries come from. From 17 Nov 2026 ChatGPT was
 * the site's largest source of WhatsApp clicks, and the listings it sent people
 * to were the ones offering monthly or short-term leases, or accepting pets —
 * the questions people put to an assistant in a sentence ("monthly condo in Bang
 * Tao", "pet friendly house Phuket"). 71 and 28 available rentals carried those
 * terms, with no page that gathered them.
 *
 * The match reads the listing's own text. It is deliberately strict: a listing
 * only counts if it says so in words, and an "only 1 year lease" or "no pets"
 * line wins over anything else in the copy.
 */

import type { Property } from "@/lib/types";

const text = (p: Property) =>
  `${p.title} ${p.description ?? ""} ${(p.features ?? []).join(" ")}`.toLowerCase();

// "daily" alone also matches "daily cleaning", and "monthly" alone matches
// "twice-monthly housekeeping" — both were false hits on the live stock (Nov
// 2026), so each word only counts in a lease phrase.
const MONTHLY =
  /short[- ]term|short stays?|month[- ]to[- ]month|(?<![-\w])monthly(?! housekeeping| cleaning| pool| garden)|minimum (stay )?(of )?(one|1|2|3|6) months?|(?<!\d)[1-6][- ]months? (min|minimum|lease|contract|stay)|daily (rental|rates?|stays?)|per night/;
const YEAR_ONLY = /only 1[- ]year lease|1[- ]year lease only|minimum (lease )?(of )?(1|one)[- ]year|12[- ]months? minimum/;


export const isMonthlyRental = (p: Property) => {
  const t = text(p);
  return MONTHLY.test(t) && !YEAR_ONLY.test(t);
};


export interface FeaturePage {
  slug: "monthly";
  /** Breadcrumb / H1. */
  heading: string;
  /** Short name for links: "Monthly & short-term rentals". */
  label: string;
  match: (p: Property) => boolean;
}

export const FEATURE_PAGES: FeaturePage[] = [
  {
    slug: "monthly",
    heading: "Monthly & Short-Term Rentals in Phuket",
    label: "Monthly & short-term rentals",
    match: isMonthlyRental,
  },
];

export const getFeaturePage = (slug: FeaturePage["slug"]) =>
  FEATURE_PAGES.find((f) => f.slug === slug)!;

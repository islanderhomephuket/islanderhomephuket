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

import { hasAmenity } from "@/lib/amenities";
import type { Intent } from "@/lib/seo";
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


const isHotel = (p: Property) => /hotel/i.test(p.property_type ?? "");

// International schools named in listing copy (Nov 2026 stock): BISP/BIS,
// UWC Thailand, HeadStart, QSI, Kajonkiet, KIS, BCIS, Lighthouse.
const SCHOOL =
  /international schools?|british international|\bbisp?\b|\buwc\b|head ?start|\bqsi\b|kajonkiet|\bbcis\b|\bkis\b|lighthouse (international )?school/;

/** A rental whose listing names an international school nearby. */
export const isNearSchool = (p: Property) => !isHotel(p) && SCHOOL.test(text(p));

/** A house, villa or townhouse with room for a family: three bedrooms or more. */
export const isFamilyHome = (p: Property) =>
  /house|villa|townhouse/i.test(p.property_type ?? "") && (Number(p.bedrooms) || 0) >= 3;

// "Freehold building on leasehold land" is a lease, not freehold. Those are
// left out so every listing here really offers a freehold title.
const LEASED_LAND =
  /leasehold land|freehold (building|house|villa)?,? ?(on )?(developer )?leasehold|developer leasehold land/;

/** For sale with a freehold title on offer (Thai name/company, or a foreign-quota condo). */
export const isFreehold = (p: Property) => {
  const t = text(p);
  return !isHotel(p) && /freehold/.test(t) && !LEASED_LAND.test(t);
};

/** A villa or house for sale at ฿20M and above. Hotels, land and condos are left out. */
export const LUXURY_MIN_PRICE = 20_000_000;
export const isLuxuryVilla = (p: Property) =>
  /villa|house/i.test(p.property_type ?? "") &&
  !/townhouse/i.test(p.property_type ?? "") &&
  (Number(p.price) || 0) >= LUXURY_MIN_PRICE;

/** For sale with a sea view in the listing's own words (same rule as the sea-view filter flag). */
export const isSeaViewSale = (p: Property) =>
  !isHotel(p) && !/land/i.test(p.property_type ?? "") && hasAmenity(p, "sea-view");

export interface FeaturePage {
  slug:
    | "monthly"
    | "near-international-schools"
    | "family-homes"
    | "freehold"
    | "luxury-villas"
    | "sea-view";
  intent: Intent;
  /**
   * false keeps the page reachable but out of search, the sitemap and the
   * site's own link rails. /rent/monthly since 30 Nov 2026: the owner wants
   * long-term tenants and buyers, not short-stay enquiries.
   */
  indexable?: boolean;
  /** Breadcrumb / H1. */
  heading: string;
  /** Short name for links: "Monthly & short-term rentals". */
  label: string;
  match: (p: Property) => boolean;
}

export const FEATURE_PAGES: FeaturePage[] = [
  {
    slug: "monthly",
    intent: "rent",
    indexable: false,
    heading: "Monthly & Short-Term Rentals in Phuket",
    label: "Monthly & short-term rentals",
    match: isMonthlyRental,
  },
  {
    slug: "near-international-schools",
    intent: "rent",
    heading: "Homes for Rent Near International Schools in Phuket",
    label: "Rentals near international schools",
    match: isNearSchool,
  },
  {
    slug: "family-homes",
    intent: "rent",
    heading: "Family Homes for Long-Term Rent in Phuket",
    label: "Family homes, 3+ bedrooms",
    match: isFamilyHome,
  },
  {
    slug: "freehold",
    intent: "buy",
    heading: "Freehold Property for Sale in Phuket",
    label: "Freehold property for sale",
    match: isFreehold,
  },
  {
    slug: "luxury-villas",
    intent: "buy",
    heading: "Luxury Villas for Sale in Phuket",
    label: "Luxury villas, ฿20M+",
    match: isLuxuryVilla,
  },
  {
    slug: "sea-view",
    intent: "buy",
    heading: "Sea-View Property for Sale in Phuket",
    label: "Sea-view property for sale",
    match: isSeaViewSale,
  },
];

/** The pages the site links to and submits for search. */
export const LISTED_FEATURE_PAGES = FEATURE_PAGES.filter((f) => f.indexable !== false);

export const featurePath = (f: FeaturePage) => `/${f.intent}/${f.slug}`;

export const getFeaturePage = (slug: FeaturePage["slug"]) =>
  FEATURE_PAGES.find((f) => f.slug === slug)!;

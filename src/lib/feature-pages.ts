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
  isVillaOrHouse(p) && (Number(p.price) || 0) >= LUXURY_MIN_PRICE;

/** A villa or house — the detached format, townhouses excluded. */
export const isVillaOrHouse = (p: Property) =>
  /villa|house/i.test(p.property_type ?? "") && !/townhouse/i.test(p.property_type ?? "");

/**
 * Any house to live in: villas, houses AND townhouses/townhomes. The rental
 * "Houses & Villas" page uses this - the user expects a ฿30k Chalong townhouse
 * (CHA-172) to show there (10/12/2026). Luxury filters keep isVillaOrHouse.
 */
export const isAnyHouse = (p: Property) =>
  /villa|house|townhome/i.test(p.property_type ?? "");

/** "Condominium", "Apartment", and the one row entered as "Condo". */
const isCondo = (p: Property) => /condo|apartment/i.test(p.property_type ?? "");

/**
 * Where luxury starts on the rental side.
 *
 * The sale book draws its line at ฿20M, which says nothing useful about a
 * rental: an asking price and a monthly rent are different numbers. On the
 * current book the median villa rent is ฿75,000 a month, and ฿100,000 is where
 * the stock turns into the private-pool, sea-view, staffed end of the market —
 * 23 short-term and 25 long-term villas as of 6 Dec 2026.
 */
export const LUXURY_RENT_MIN = 100_000;

/** Priced per night rather than per month: holiday stock by definition. */
const isNightly = (p: Property) => p.rent_period === "day";

/**
 * Short lets reach the book two ways — a nightly rate, or a monthly listing
 * whose own copy offers a short term. `isMonthlyRental` reads the copy; this
 * adds the ones the price field already settles.
 */
export const isShortTermRental = (p: Property) => isNightly(p) || isMonthlyRental(p);

/**
 * Luxury villas for a holiday or a season. A nightly rate always qualifies:
 * the cheapest on the book is ฿12,000 a night, far past the monthly line.
 */
export const isLuxuryShortTerm = (p: Property) =>
  isVillaOrHouse(p) &&
  isShortTermRental(p) &&
  (isNightly(p) || (Number(p.price) || 0) >= LUXURY_RENT_MIN);

/** Luxury villas on a yearly contract. */
export const isLuxuryLongTerm = (p: Property) =>
  isVillaOrHouse(p) && !isShortTermRental(p) && (Number(p.price) || 0) >= LUXURY_RENT_MIN;

/** Condos on a yearly contract, at any budget. */
export const isLongTermCondo = (p: Property) => isCondo(p) && !isShortTermRental(p);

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
    | "sea-view"
    | "luxury-short-term"
    | "luxury-long-term"
    | "long-term-condos"
    | "houses-villas";
  intent: Intent;
  /**
   * false keeps the page reachable but out of search, the sitemap and the
   * site's own link rails. Unused: the user chose to keep /rent/monthly
   * indexed and linked (30 Nov 2026).
   */
  indexable?: boolean;
  /** Breadcrumb / H1. */
  heading: string;
  /** Short name for links: "Monthly & short-term rentals". */
  label: string;
  match: (p: Property) => boolean;
}

export const FEATURE_PAGES: FeaturePage[] = [
  // The three the homepage category cards open. They sit above `monthly`
  // because that page now overlaps them: a short-term luxury villa appears on
  // both, which is correct — one page is about the lease, this one about the
  // kind of house.
  {
    slug: "luxury-short-term",
    intent: "rent",
    heading: "Luxury Pool Villas for Short-Term Rent in Phuket",
    label: "Luxury villas, short-term",
    match: isLuxuryShortTerm,
  },
  {
    slug: "luxury-long-term",
    intent: "rent",
    heading: "Luxury Villas for Long-Term Rent in Phuket",
    label: "Luxury villas, yearly",
    match: isLuxuryLongTerm,
  },
  {
    slug: "long-term-condos",
    intent: "rent",
    heading: "Condos for Long-Term Rent in Phuket",
    label: "Condos, yearly",
    match: isLongTermCondo,
  },
  {
    // The fourth homepage card, 10/12/2026. The three above it are all
    // "luxury" or "condo"; this is the plain answer for a family looking for
    // a house to live in, at any budget - 115 of the 229 live rentals.
    slug: "houses-villas",
    intent: "rent",
    heading: "Houses & Villas for Rent in Phuket",
    label: "Houses & villas for rent",
    match: isAnyHouse,
  },
  {
    slug: "monthly",
    intent: "rent",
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

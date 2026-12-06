/**
 * Filtering for the /rent, /buy and /rent/<area>, /buy/<area> listing pages,
 * run in the browser.
 *
 * These pages used to read `searchParams` on the server, which forces Next.js to
 * render them on EVERY request — no cache at all — and the bare /rent and /buy
 * pages paid that too, filters or not. With ~900 listings and crawlers walking
 * every hub page, that was the bulk of the server CPU, and on 14/11/2026 Vercel
 * paused the whole site for exceeding the Hobby plan's fair-use CPU limit.
 *
 * Now the pages are static (ISR) and ship the listing set once; the filter bar
 * still writes the same query string, and these functions apply it client-side.
 * Old links with ?area=… keep working — the query is simply read in the browser.
 */
import { normalizePropertyType } from "./property-type-pages";
import {
  AMENITY_SEARCH_WORDS,
  FILTERABLE_AMENITIES,
  deriveAmenities,
  hasAmenity,
  type AmenityFlag,
} from "./amenities";
import type { Property } from "./types";

type Sort = "newest" | "price-asc" | "price-desc";

export type ListingFilters = {
  area?: string;
  propertyType?: string;
  bedrooms?: number;
  bathrooms?: number;
  minPrice?: number;
  maxPrice?: number;
  query?: string;
  sort?: Sort;
  /** Amenity slugs that must ALL be present — "pool", "furnished", "pets". */
  amenities?: AmenityFlag[];
  /** Rentals only: "month" = monthly/yearly leases, "day" = nightly holiday rentals. */
  period?: "month" | "day";
};

/** Nightly listings carry rent_period "day"; everything else is a monthly lease. */
export function rentPeriodOf(p: Property): "month" | "day" {
  return p.rent_period === "day" ? "day" : "month";
}

/** `?has=pool,furnished` — one parameter, so the URL stays short. */
const AMENITY_PARAM = "has";
const KNOWN_AMENITIES = new Set(FILTERABLE_AMENITIES.map((a) => a.flag));

function amenityList(v: string | null): AmenityFlag[] | undefined {
  if (!v) return undefined;
  const out = v
    .split(",")
    .map((s) => s.trim())
    .filter((s): s is AmenityFlag => KNOWN_AMENITIES.has(s as AmenityFlag));
  return out.length ? out : undefined;
}

/**
 * Lowercased words, split on anything that is not a letter or a digit.
 *
 * The text search used to be a plain substring match on title + area +
 * reference, which matched inside words: "d condo" — the biggest project on
 * the books — also returned every "1-Bed Condo", because "bed condo" contains
 * it. Matching whole words, with each search term allowed to be a prefix of
 * one, keeps "annara", "raw" and "CND-232" working and drops the accidents.
 */
function words(s: string): string[] {
  return s
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function num(v: string | null): number | undefined {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export function parseListingFilters(params: URLSearchParams): ListingFilters {
  return {
    area: params.get("area") || undefined,
    propertyType: params.get("propertyType") || undefined,
    bedrooms: num(params.get("bedrooms")),
    bathrooms: num(params.get("bathrooms")),
    minPrice: num(params.get("minPrice")),
    maxPrice: num(params.get("maxPrice")),
    query: params.get("q") || undefined,
    sort: (params.get("sort") as Sort) || "newest",
    amenities: amenityList(params.get(AMENITY_PARAM)),
    period:
      params.get("period") === "day" ? "day" : params.get("period") === "month" ? "month" : undefined,
  };
}

export function isFiltering(f: ListingFilters): boolean {
  return Boolean(
    f.area ||
      f.propertyType ||
      f.bedrooms ||
      f.bathrooms ||
      f.minPrice != null ||
      f.maxPrice != null ||
      f.query ||
      f.amenities?.length ||
      f.period ||
      (f.sort && f.sort !== "newest"),
  );
}

/** Price relevant to the page (sale vs rent) for listings that are both. */
function effectivePrice(p: Property, listingType: "sale" | "rent"): number {
  if (p.listing_type === "both" && listingType === "rent") return p.rent_price ?? 0;
  return p.price ?? 0;
}

export function applyListingFilters(
  list: Property[],
  f: ListingFilters,
  listingType: "sale" | "rent",
): Property[] {
  let out = list;
  if (f.area) out = out.filter((p) => p.area_slug === f.area);
  if (f.period && listingType === "rent") out = out.filter((p) => rentPeriodOf(p) === f.period);
  if (f.propertyType) {
    const want = normalizePropertyType(f.propertyType);
    out = out.filter((p) => normalizePropertyType(p.property_type) === want);
  }
  if (f.bedrooms != null) out = out.filter((p) => p.bedrooms >= f.bedrooms!);
  if (f.bathrooms != null) out = out.filter((p) => p.bathrooms >= f.bathrooms!);
  if (f.amenities?.length)
    out = out.filter((p) => f.amenities!.every((a) => hasAmenity(p, a)));
  if (f.minPrice != null)
    out = out.filter((p) => effectivePrice(p, listingType) >= f.minPrice!);
  if (f.maxPrice != null)
    out = out.filter((p) => effectivePrice(p, listingType) <= f.maxPrice!);
  if (f.query) {
    const terms = words(f.query);
    if (terms.length > 0) {
      out = out.filter((p) => {
        // Amenity flags ride along (descriptions never reach the browser), so
        // "short term" finds a listing that says so only in its description.
        const flags = (p.amenities ?? deriveAmenities(p))
          .map((a) => `${a} ${AMENITY_SEARCH_WORDS[a] ?? ""}`)
          .join(" ");
        const haystack = words(
          `${p.title} ${p.area_slug} ${p.reference ?? ""} ${flags}`,
        );
        return terms.every((t) =>
          // A term of one or two characters has to BE a word, not start one:
          // the "d" of "d condo" otherwise pulls in every Decorated and
          // Downtown. Three characters or more may be a prefix, so "raw"
          // still finds Rawai and "ann" finds Annara.
          t.length <= 2
            ? haystack.includes(t)
            : haystack.some((w) => w.startsWith(t)),
        );
      });
    }
  }
  if (f.sort === "price-asc")
    out = [...out].sort((a, b) => effectivePrice(a, listingType) - effectivePrice(b, listingType));
  else if (f.sort === "price-desc")
    out = [...out].sort((a, b) => effectivePrice(b, listingType) - effectivePrice(a, listingType));
  return out;
}

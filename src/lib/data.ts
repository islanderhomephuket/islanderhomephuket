import { cache } from "react";
import { createClient, createPublicClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/config";
import {
  MOCK_PROPERTIES,
  MOCK_BLOG_POSTS,
  MOCK_LEADS,
} from "./mock-data";
import { FEATURED_PINNED } from "./constants";
import { NOTION_PROPERTIES } from "./notion-data";
import { MANUAL_LISTINGS } from "./manual-listings";
import { normalizePropertyType } from "./property-type-pages";
import { deriveAmenities } from "./amenities";
import { parseAvailability } from "./availability";
import { parseRentalTerm } from "./rental-term";
import { saleSignals } from "./sale-signals";
import type { BlogPost, Lead, Property, PropertyFilters } from "./types";

/**
 * Listings shown when Supabase isn't configured.
 * Combines hand-curated houses (added one-by-one) with any Notion imports.
 */
const DEMO_PROPERTIES: Property[] = [...MANUAL_LISTINGS, ...NOTION_PROPERTIES];
void MOCK_PROPERTIES;

/** Whether the live database is wired up. */
export function isLive(): boolean {
  return isSupabaseConfigured();
}

function withCover(p: Property): Property {
  // PostgREST returns an embedded resource in no particular order, so the
  // gallery showed photos in whatever order the rows came back in — a listing
  // whose cover row was inserted last opened on "2 / 2" with the thumbnails
  // reversed. sort_order is the order the listing was built in; honour it
  // once here, where every query path already passes.
  const images = p.images
    ? [...p.images].sort((a, b) => a.sort_order - b.sort_order)
    : p.images;
  const cover =
    p.cover_image ??
    images?.find((i) => i.is_cover)?.url ??
    images?.[0]?.url ??
    "/properties/villa-1.webp";
  // All derived once here, where every query path passes: the amenity flags,
  // the date the home comes free and the shortest let the owner will take all
  // live in the description, and the description does not survive
  // `stripToCardFields`.
  const free = parseAvailability(p.description);
  const term = parseRentalTerm(p);
  return {
    ...p,
    images,
    cover_image: cover,
    amenities: deriveAmenities(p),
    available_from: free?.date,
    available_label: free?.label,
    rental_term: term?.id,
    rental_term_label: term?.label,
    signals: saleSignals(p),
  };
}

/**
 * Drop everything a property card never reads.
 *
 * Only needed when a list crosses into a client component: React has to
 * serialise the props into the flight payload, so the page pays for each
 * listing twice — once as rendered HTML and again as JSON. The month window is
 * 151 listings, and their descriptions and feature arrays are ~100KB of that
 * JSON that no card ever renders. The cover URL is kept; the gallery is not,
 * since a card shows one photo and the detail page loads its own.
 */
export function stripToCardFields(list: Property[]): Property[] {
  return list.map((p) => ({
    ...p,
    description: "",
    features: [],
    images: undefined,
    // `amenities` is deliberately kept: it is a handful of slugs, and the
    // filter bar reads it instead of the description that is dropped here.
  }));
}

/** Price relevant to the current filter context (sale vs rent) for dual listings. */
function effectivePrice(p: Property, ctx?: "sale" | "rent" | "both"): number {
  if (p.listing_type === "both" && ctx === "rent") return p.rent_price ?? 0;
  return p.price ?? 0;
}

function applyFilters(list: Property[], f: PropertyFilters = {}): Property[] {
  let out = list.filter((p) => p.status !== "draft");

  // "both" listings appear under both Buy and Rent.
  if (f.listingType)
    out = out.filter(
      (p) => p.listing_type === f.listingType || p.listing_type === "both",
    );
  if (f.area) out = out.filter((p) => p.area_slug === f.area);
  if (f.propertyType)
    out = out.filter(
      (p) =>
        normalizePropertyType(p.property_type) ===
        normalizePropertyType(f.propertyType),
    );
  if (f.minPrice != null)
    out = out.filter((p) => effectivePrice(p, f.listingType) >= f.minPrice!);
  if (f.maxPrice != null)
    out = out.filter((p) => effectivePrice(p, f.listingType) <= f.maxPrice!);
  if (f.bedrooms != null)
    out = out.filter((p) => p.bedrooms >= f.bedrooms!);
  if (f.featured) out = out.filter((p) => p.is_featured);
  if (f.query) {
    const q = f.query.toLowerCase();
    out = out.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.area_slug.toLowerCase().includes(q) ||
        (p.reference ?? "").toLowerCase().includes(q),
    );
  }

  switch (f.sort) {
    case "price-asc":
      out = [...out].sort(
        (a, b) => effectivePrice(a, f.listingType) - effectivePrice(b, f.listingType),
      );
      break;
    case "price-desc":
      out = [...out].sort(
        (a, b) => effectivePrice(b, f.listingType) - effectivePrice(a, f.listingType),
      );
      break;
    default:
      out = [...out].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
  }
  return out.map(withCover);
}

/* ─────────────────────────── Properties ─────────────────────────── */

/**
 * One fetch of the whole book per build worker.
 *
 * `cache()` below dedupes within a single render, which is what it is for —
 * but a static build renders every page on its own, so each of the ~1,300
 * listing pages pulled all 1,055 rows again: ~3.3 MB a time, several gigabytes
 * out of Supabase per deploy. On 11/12/2026 the database stopped answering
 * partway through and the build died on six pages at once with `getProperties
 * failed`, which is what that volume buys on the free plan.
 *
 * During `next build` the unfiltered query now runs once per worker and every
 * page after the first reads the result. At request time nothing changes: the
 * promise is deliberately not kept, because a Worker isolate holding a
 * snapshot would serve yesterday's listings for as long as it stayed warm.
 *
 * Only the unfiltered call is served this way. A filtered one still goes to
 * PostgREST, so no filter is reimplemented here and none can drift.
 */
const IS_BUILD =
  process.env.NEXT_PHASE === "phase-production-build" ||
  process.env.NEXT_PHASE === "phase-export";

let bookPromise: Promise<Property[]> | null = null;

export const getProperties = cache(
  async (filters: PropertyFilters = {}): Promise<Property[]> => {
    const supabase = createPublicClient();
    if (!supabase) return applyFilters(DEMO_PROPERTIES, filters);

    // Only the cover image, not the whole gallery. The 823 listings carry 13,775
    // image rows between them, and pulling all of them for a page that shows one
    // photo per card made this query take ~15s; run a few of them at once — which
    // is exactly what prerendering ~140 hub pages does — and Postgres cancelled it
    // with `57014 statement timeout`. Every hub page then fell through to the
    // bundled demo catalogue below, computed a listing count of nearly zero, and
    // noindexed itself: 34 pages with real stock (59 houses in Koh Kaew, 52 condos
    // in Kathu) were served to Google as empty and blocked from the index.
    // Narrowed to the cover, the same 25 concurrent queries all return in ~3s.
    // The gallery is loaded per listing by getPropertyBySlug, which still takes
    // `images(*)` — one row, so it costs nothing.
    // Rebuilt per page: a PostgREST builder carries its own state, so the same
    // one cannot be awaited twice with different ranges.
    const build = () => {
    let query = supabase
      .from("properties")
      .select("*, images:property_images(url, alt, sort_order, is_cover)")
      .eq("images.is_cover", true)
      .neq("status", "draft");

    if (filters.listingType) query = query.eq("listing_type", filters.listingType);
    if (filters.area) query = query.eq("area_slug", filters.area);
    // `ilike` with no wildcards is an exact match that ignores case, so a listing
    // entered as "villa" still answers the "Villa" filter.
    if (filters.propertyType)
      query = query.ilike("property_type", filters.propertyType);
    if (filters.minPrice != null) query = query.gte("price", filters.minPrice);
    if (filters.maxPrice != null) query = query.lte("price", filters.maxPrice);
    if (filters.bedrooms != null) query = query.gte("bedrooms", filters.bedrooms);
    if (filters.featured) query = query.eq("is_featured", true);
    if (filters.query) query = query.ilike("title", `%${filters.query}%`);

    if (filters.sort === "price-asc") query = query.order("price", { ascending: true });
    else if (filters.sort === "price-desc") query = query.order("price", { ascending: false });
    else query = query.order("created_at", { ascending: false });

      return query;
    };

    // PostgREST answers with at most 1000 rows and says nothing about the rest.
    // The book passed 1000 in December 2026 and the overflow vanished without a
    // symptom: 48 listings fell off the oldest end, 28 of them still available —
    // the ฿40.8M Vimannaya villa, ฿36.5M Annara, most of the Chalong and Koh
    // Kaew sale stock. They had working detail pages and appeared on no hub, no
    // area page and in no count on the site. Page through so the cap cannot
    // quietly hide stock again as the book grows.
    const run = async (): Promise<Property[]> => {
      const PAGE = 1000;
      const rows: Property[] = [];
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await build().range(from, from + PAGE - 1);
        // Never answer a live query with the bundled demo catalogue. Doing so turned a
        // database timeout into 80 fake listings that rendered, got counted, and drove
        // the `noindex` decision on every hub page — a failure that looked like a
        // working site. Throwing instead fails the build loudly, and at request time
        // Next.js keeps serving the last good render and retries, which is what a
        // transient database error should do.
        if (error || !data) {
          throw new Error(
            `getProperties failed: ${error?.message ?? "no rows returned"}`,
          );
        }
        rows.push(...(data as Property[]));
        if (data.length < PAGE) break;
      }
      return rows.map(withCover);
    };

    // The whole book, fetched once for the build. On failure the promise is
    // dropped so the next page retries, rather than every remaining page
    // inheriting one bad fetch.
    if (IS_BUILD && Object.keys(filters).length === 0) {
      if (!bookPromise) {
        bookPromise = run()
          .then((rows) => {
            // One line per worker in the build log. If this ever prints once
            // per page again, the snapshot has stopped working.
            console.log(`[properties] ${rows.length} listings fetched for this build worker`);
            return rows;
          })
          .catch((err) => {
            bookPromise = null;
            throw err;
          });
      }
      return bookPromise;
    }

    return run();
  },
);

/**
 * The homepage's Signature row: the slugs in FEATURED_PINNED, in that order,
 * and nothing else.
 *
 * It used to top the row up from the rest of the featured listings, which is
 * fine while the row is called "Signature" and awful once it is called "Pool
 * villas 10-20M": a pinned listing turned draft in another session, the gap
 * closed over with a 6.5M smart home, and the heading was lying about it. A
 * short row is the honest answer - a missing listing should show as missing.
 */
export const getSignatureProperties = cache(async (): Promise<Property[]> => {
  const all = await getProperties({ featured: true });
  return FEATURED_PINNED.map((slug) => all.find((p) => p.slug === slug)).filter(
    (p): p is Property => p != null,
  );
});

/** How long a listing stays on the Newest list. Matches the 7-day "New" badge on cards. */
export const NEWEST_DAYS = 7;
export const NEWEST_COUNT = 60;
/**
 * The second window on the same page: a rolling month. A week carries ~40
 * listings and a month ~130, so the month is capped lower than its true count
 * — a page of 120 cards is already long, and anything older is better found
 * through the area and type hubs.
 */
export const NEWEST_MONTH_DAYS = 30;
export const NEWEST_MONTH_COUNT = 120;

/** Listings published in the last `days` days, newest first, at most `limit`. They fall off by themselves. */
export const getNewestProperties = cache(
  async (limit = NEWEST_COUNT, days = NEWEST_DAYS): Promise<Property[]> => {
    const all = await getProperties();
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return all
      .filter((p) => p.created_at && new Date(p.created_at).getTime() >= cutoff)
      .slice(0, limit);
  },
);

export const getPropertyBySlug = cache(
  async (slug: string): Promise<Property | null> => {
    const supabase = createPublicClient();
    if (!supabase) {
      const found = DEMO_PROPERTIES.find((p) => p.slug === slug);
      return found ? withCover(found) : null;
    }
    const { data, error } = await supabase
      .from("properties")
      .select("*, images:property_images(*)")
      .eq("slug", slug)
      // Draft is how a listing is taken off the site. Without this the card vanished
      // from every hub but the page itself still answered at its old URL.
      .neq("status", "draft")
      .maybeSingle();
    // Fall back to the bundled demo data only when the database is unreachable.
    // A slug that is simply absent (or drafted) must 404: the demo set carries the
    // old July flagships (BT01…), and falling back on !data kept their pages alive
    // after they were drafted as duplicates (2026-09-16).
    if (error) {
      const found = DEMO_PROPERTIES.find((p) => p.slug === slug);
      return found ? withCover(found) : null;
    }
    if (!data) return null;
    return withCover(data as Property);
  },
);

export const getPropertyById = cache(
  async (id: string): Promise<Property | null> => {
    const supabase = await createClient();
    if (!supabase) {
      const found = DEMO_PROPERTIES.find((p) => p.id === id);
      return found ? withCover(found) : null;
    }
    const { data, error } = await supabase
      .from("properties")
      .select("*, images:property_images(*)")
      .eq("id", id)
      .single();
    if (error || !data) {
      const found = DEMO_PROPERTIES.find((p) => p.id === id);
      return found ? withCover(found) : null;
    }
    return withCover(data as Property);
  },
);

export const getRelatedProperties = cache(
  async (property: Property, limit = 3): Promise<Property[]> => {
    const all = await getProperties({ listingType: property.listing_type });
    return all
      .filter((p) => p.id !== property.id)
      .sort((a, b) => {
        const aScore = a.area_slug === property.area_slug ? 0 : 1;
        const bScore = b.area_slug === property.area_slug ? 0 : 1;
        return aScore - bScore;
      })
      .slice(0, limit);
  },
);

/**
 * The listings behind a saved shortlist, by id.
 *
 * The shortlist lives in the visitor's browser (there are no accounts), so
 * only the ids travel and the cards are built from live rows: a home let or
 * sold since it was saved comes back with its stamp on it, and a reduced
 * price comes back reduced. A drafted listing comes back not at all, which is
 * how it should leave a shortlist too.
 *
 * Unlike `getProperties` this needs no paging — the caller caps the list well
 * under PostgREST's 1000-row answer.
 */
export const getPropertiesByIds = cache(
  async (ids: string[]): Promise<Property[]> => {
    if (ids.length === 0) return [];
    const supabase = createPublicClient();
    if (!supabase) {
      return DEMO_PROPERTIES.filter((p) => ids.includes(p.id)).map(withCover);
    }
    const { data, error } = await supabase
      .from("properties")
      .select("*, images:property_images(url, alt, sort_order, is_cover)")
      .eq("images.is_cover", true)
      .neq("status", "draft")
      .in("id", ids);
    if (error || !data) {
      throw new Error(
        `getPropertiesByIds failed: ${error?.message ?? "no rows returned"}`,
      );
    }
    return (data as Property[]).map(withCover);
  },
);

export const getPropertiesByArea = cache(
  async (areaSlug: string): Promise<Property[]> => {
    return getProperties({ area: areaSlug });
  },
);

/** All property slugs (for static params / sitemap). */
export async function getAllPropertySlugs(): Promise<string[]> {
  const all = await getProperties();
  return all.map((p) => p.slug);
}

/* ─────────────────────────── Blog ─────────────────────────── */

/**
 * A post is live once it is published AND its publish time has arrived, so a
 * post can be scheduled by publishing it with a future `published_at`.
 */
function isPostLive(post: BlogPost, now = Date.now()): boolean {
  if (!post.published) return false;
  return !post.published_at || new Date(post.published_at).getTime() <= now;
}

export const getBlogPosts = cache(
  async (opts: { includeUnpublished?: boolean } = {}): Promise<BlogPost[]> => {
    const supabase = opts.includeUnpublished
      ? await createClient()
      : createPublicClient();
    if (!supabase) {
      return MOCK_BLOG_POSTS.filter(
        (p) => opts.includeUnpublished || isPostLive(p),
      ).sort(
        (a, b) =>
          new Date(b.published_at ?? b.created_at).getTime() -
          new Date(a.published_at ?? a.created_at).getTime(),
      );
    }
    let query = supabase.from("blog_posts").select("*");
    if (!opts.includeUnpublished) query = query.eq("published", true);
    const { data, error } = await query.order("published_at", {
      ascending: false,
      nullsFirst: false,
    });
    if (error || !data)
      return MOCK_BLOG_POSTS.filter((p) => isPostLive(p));
    const posts = data as BlogPost[];
    return opts.includeUnpublished ? posts : posts.filter((p) => isPostLive(p));
  },
);

export const getBlogPostBySlug = cache(
  async (slug: string): Promise<BlogPost | null> => {
    const supabase = createPublicClient();
    const mock = () => {
      const found = MOCK_BLOG_POSTS.find((p) => p.slug === slug);
      return found && isPostLive(found) ? found : null;
    };
    if (!supabase) return mock();
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .single();
    if (error || !data) return mock();
    const post = data as BlogPost;
    // Drafts and scheduled posts 404 rather than staying reachable by URL.
    return isPostLive(post) ? post : null;
  },
);

export const getBlogPostById = cache(
  async (id: string): Promise<BlogPost | null> => {
    const supabase = await createClient();
    if (!supabase) {
      return MOCK_BLOG_POSTS.find((p) => p.id === id) ?? null;
    }
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("id", id)
      .single();
    if (error || !data)
      return MOCK_BLOG_POSTS.find((p) => p.id === id) ?? null;
    return data as BlogPost;
  },
);

export async function getAllBlogSlugs(): Promise<string[]> {
  const posts = await getBlogPosts();
  return posts.map((p) => p.slug);
}

/* ─────────────────────────── Leads ─────────────────────────── */

export const getLeads = cache(async (): Promise<Lead[]> => {
  const supabase = await createClient();
  if (!supabase) return MOCK_LEADS;
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false });
  if (error || !data) return MOCK_LEADS;
  return data as Lead[];
});

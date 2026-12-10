"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { PropertyGrid } from "@/components/property/property-grid";
import {
  PriceRangeFields,
  Select,
} from "@/components/property/property-filters";
import { AREAS } from "@/lib/constants";
import { FILTERABLE_AMENITIES, type AmenityFlag } from "@/lib/amenities";
import { applyListingFilters, rentPeriodOf } from "@/lib/listing-filters";
import { PROPERTY_TYPE_PAGES, normalizePropertyType } from "@/lib/property-type-pages";
import {
  filterNewest,
  filterNewestByIntent,
  getNewestBand,
  newestBandPrice,
  type NewestIntent,
} from "@/lib/newest-filters";
import type { Property } from "@/lib/types";
import { cn } from "@/lib/utils";

const INTENTS: { id: NewestIntent; label: string }[] = [
  { id: "all", label: "All" },
  { id: "sale", label: "For Sale" },
  { id: "rent", label: "For Rent" },
];

const isIntent = (v: string | null): v is NewestIntent =>
  v === "all" || v === "sale" || v === "rent";

/**
 * The query string, as a store React can read.
 *
 * The filter lives in the URL rather than in component state so the narrowed
 * list is a link — "new rentals ฿15–25K this week" is something we send to a
 * client on LINE, and that only works if the address bar follows along. It is
 * written with the History API instead of `router.replace`, because a router
 * navigation would make this page dynamic and pull its listing links out of the
 * static HTML; `useSyncExternalStore` then gives us the value without reading
 * `window` during render.
 */
const listeners = new Set<() => void>();

function subscribeToSearch(onChange: () => void) {
  listeners.add(onChange);
  // Back/forward still has to work even though we only ever replace.
  window.addEventListener("popstate", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", onChange);
  };
}

const getSearch = () => window.location.search;
/** No query string on the server, so the first paint is the unfiltered list. */
const getServerSearch = () => "";

/** Set the keys given, drop the ones set to nothing, leave the rest alone. */
function writeSearch(updates: Record<string, string | null | undefined>) {
  const params = new URLSearchParams(window.location.search);
  Object.entries(updates).forEach(([key, value]) => {
    if (value) params.set(key, value);
    else params.delete(key);
  });
  const qs = params.toString();
  window.history.replaceState(
    null,
    "",
    qs ? `${window.location.pathname}?${qs}` : window.location.pathname,
  );
  listeners.forEach((l) => l());
}

/**
 * The filtered half of the Newest page: the sale/rent split, zone, a min–max
 * price, sort, and the grid itself. Same four controls as every other listing
 * page on the site, so the habit carries from one to the next.
 *
 * It is handed the whole window and filters in the browser rather than through
 * a new query, for two reasons. The page stays statically rendered, so every
 * listing link is in the HTML Google is served — the thing the September audit
 * found broken elsewhere on this site. And a filter that costs a round trip
 * feels broken on a phone on 4G, which is how most of these links are opened.
 *
 * The cap is applied after filtering, not before: "For Sale" on the month view
 * should show all 45 sale listings, not whichever of them survived a 120-card
 * cut taken from a list that is three quarters rentals.
 */
export function NewestListingsBrowser({
  properties,
  cap,
  days,
  emptyMessage,
}: {
  properties: Property[];
  cap: number;
  days: number;
  emptyMessage: string;
}) {
  const search = useSyncExternalStore(
    subscribeToSearch,
    getSearch,
    getServerSearch,
  );
  // The price inputs are uncontrolled, so clearing the URL is not enough to
  // empty them — remounting them is.
  const [resetKey, setResetKey] = useState(0);

  const params = new URLSearchParams(search);
  const raw = params.get("for");
  const intent: NewestIntent = isIntent(raw) ? raw : "all";
  // ?price=<band> is how this page used to filter. The bands are gone from the
  // bar, but links already sent to clients still carry one, so it still counts.
  const bandId = getNewestBand(intent, params.get("price"))?.id ?? null;
  const areaSlug = params.get("area") ?? "";
  const minPrice = params.get("minPrice") ?? "";
  const maxPrice = params.get("maxPrice") ?? "";
  const sort = params.get("sort") ?? "newest";
  // The rest of the set, the same parameters the /buy and /rent bars use, so
  // a link built on one page means the same thing on this one.
  const query = params.get("q") ?? "";
  const typeSlug = params.get("type") ?? "";
  const bedrooms = params.get("bedrooms") ?? "";
  const bathrooms = params.get("bathrooms") ?? "";
  const period = params.get("period") ?? "";
  const amenityParam = params.get("has") ?? "";
  // Memoised on the string, so the array itself is stable between renders and
  // can be a plain dependency below.
  const amenities = useMemo(
    () =>
      amenityParam
        .split(",")
        .filter((a): a is AmenityFlag =>
          FILTERABLE_AMENITIES.some((x) => x.flag === a),
        ),
    [amenityParam],
  );
  const [openMobile, setOpenMobile] = useState(false);

  const counts = useMemo(
    () => ({
      all: properties.length,
      sale: filterNewestByIntent(properties, "sale").length,
      rent: filterNewestByIntent(properties, "rent").length,
    }),
    [properties],
  );

  /** Only the zones holding something on this side of the market. */
  const zones = useMemo(() => {
    const inIntent = filterNewestByIntent(properties, intent);
    return AREAS.map((area) => ({
      area,
      count: inIntent.filter((p) => p.area_slug === area.slug).length,
    })).filter((z) => z.count > 0);
  }, [properties, intent]);

  /** Only the property types holding something on this side of the market. */
  const types = useMemo(() => {
    const inIntent = filterNewestByIntent(properties, intent);
    return PROPERTY_TYPE_PAGES.map((t) => ({
      slug: t.slug,
      label: t.plural,
      count: inIntent.filter((p) =>
        t.match.some(
          (m) => normalizePropertyType(p.property_type) === normalizePropertyType(m),
        ),
      ).length,
    })).filter((t) => t.count > 0);
  }, [properties, intent]);

  /** Nightly and monthly both on this side? Then the period switch is worth showing. */
  const showPeriod = useMemo(() => {
    if (intent !== "rent") return false;
    const inIntent = filterNewestByIntent(properties, "rent");
    return (
      inIntent.some((p) => rentPeriodOf(p) === "day") &&
      inIntent.some((p) => rentPeriodOf(p) === "month")
    );
  }, [properties, intent]);

  const matching = useMemo(() => {
    let out = filterNewest(properties, intent, bandId);
    if (areaSlug) out = out.filter((p) => p.area_slug === areaSlug);

    /**
     * Search, type, bedrooms, bathrooms and the amenity toggles run through
     * the same matchers as /buy and /rent, so "3 bed pool" narrows a list the
     * same way wherever it is typed. Price and sort are left to the block
     * below: under "All" a sale price and a monthly rent share a column and
     * neither of those functions can know which one a listing is being
     * compared on.
     */
    out = applyListingFilters(
      out,
      {
        query: query || undefined,
        propertyType: typeSlug
          ? PROPERTY_TYPE_PAGES.find((t) => t.slug === typeSlug)?.match[0]
          : undefined,
        bedrooms: bedrooms ? Number(bedrooms) : undefined,
        bathrooms: bathrooms ? Number(bathrooms) : undefined,
        amenities: amenities.length ? amenities : undefined,
      },
      intent === "rent" ? "rent" : "sale",
    );
    if (period && intent === "rent")
      out = out.filter((p) => rentPeriodOf(p) === period);

    /**
     * The figure this listing is compared on. Under "All" a sale price and a
     * monthly rent sit in one list and there is no shared axis — which is why
     * the price fields only appear once a side is chosen. Null means the
     * listing has no comparable number (unpriced, or a nightly rate).
     */
    const priceOf = (p: Property) =>
      intent === "all" ? (p.price ?? null) : newestBandPrice(p, intent);

    const min = Number(minPrice);
    const max = Number(maxPrice);
    if (minPrice && Number.isFinite(min))
      out = out.filter((p) => {
        const v = priceOf(p);
        return v != null && v >= min;
      });
    if (maxPrice && Number.isFinite(max))
      out = out.filter((p) => {
        const v = priceOf(p);
        return v != null && v <= max;
      });

    if (sort === "price-asc" || sort === "price-desc") {
      const dir = sort === "price-asc" ? 1 : -1;
      out = [...out].sort((a, b) => {
        const x = priceOf(a);
        const y = priceOf(b);
        // Nothing to compare: those go last whichever way the list is sorted.
        if (x == null) return y == null ? 0 : 1;
        if (y == null) return -1;
        return (x - y) * dir;
      });
    }
    return out;
  }, [
    properties,
    intent,
    bandId,
    areaSlug,
    minPrice,
    maxPrice,
    sort,
    query,
    typeSlug,
    bedrooms,
    bathrooms,
    period,
    amenities,
  ]);

  const shown = matching.slice(0, cap);
  /** How many controls are set, for the Filters button on phones. */
  const activeCount =
    (areaSlug ? 1 : 0) +
    (minPrice ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    (query ? 1 : 0) +
    (typeSlug ? 1 : 0) +
    (bedrooms ? 1 : 0) +
    (bathrooms ? 1 : 0) +
    (period ? 1 : 0) +
    (sort !== "newest" ? 1 : 0) +
    amenities.length;
  const filtered =
    intent !== "all" ||
    bandId != null ||
    areaSlug !== "" ||
    minPrice !== "" ||
    maxPrice !== "" ||
    sort !== "newest" ||
    query !== "" ||
    typeSlug !== "" ||
    bedrooms !== "" ||
    bathrooms !== "" ||
    period !== "" ||
    amenities.length > 0;

  return (
    <>
      <div className="flex flex-col gap-4 border border-sand bg-ink p-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="For sale or for rent"
          className="inline-flex gap-1 self-start rounded-full border border-paper/15 bg-charcoal p-1"
        >
          {INTENTS.map(({ id, label }) => {
            const active = id === intent;
            return (
              <button
                key={id}
                type="button"
                // Switching sides drops the price rather than silently emptying
                // the page with a ceiling from the other market.
                onClick={() => {
                  writeSearch({
                    for: id === "all" ? null : id,
                    price: null,
                    minPrice: null,
                    maxPrice: null,
                    // Daily/monthly is a rental question.
                    period: id === "rent" ? period || null : null,
                  });
                  setResetKey((n) => n + 1);
                }}
                aria-pressed={active}
                className={cn(
                  "whitespace-nowrap rounded-full px-3.5 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.12em] transition-colors sm:px-4 sm:text-xs sm:tracking-[0.16em]",
                  active
                    ? "bg-paper text-ink"
                    : "text-paper/55 hover:text-paper",
                )}
              >
                {label}
                <span
                  className={cn(
                    "ml-1.5 tabular-nums",
                    active ? "text-ink/55" : "text-paper/35",
                  )}
                >
                  {counts[id]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Phones get a button rather than ten controls stacked over the
            grid. The number on it is how many are set, so a filter left on
            from an earlier search is visible while it is folded away. */}
        <button
          type="button"
          onClick={() => setOpenMobile((v) => !v)}
          aria-expanded={openMobile}
          className="inline-flex h-12 items-center justify-center gap-2 self-start border border-sand bg-ink px-4 text-xs font-semibold uppercase tracking-[0.14em] text-paper/70 transition-colors hover:text-paper lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeCount > 0 && (
            <span className="rounded-full bg-paper px-2 py-0.5 text-[0.6rem] text-ink">
              {activeCount}
            </span>
          )}
        </button>

        <div
          className={cn(
            // The whole set is a lot of controls for a phone, so below lg it
            // sits behind the Filters button and opens in place.
            "flex-wrap items-center gap-3",
            openMobile ? "flex" : "hidden lg:flex",
          )}
        >
          <div className="relative min-w-[13rem] flex-1 lg:max-w-[16rem]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/40" />
            <input
              // Uncontrolled, so Clear has to remount it to empty the box —
              // the same reason the price fields carry this key.
              key={resetKey}
              type="search"
              defaultValue={query}
              placeholder="Name, project, reference…"
              onChange={(e) => writeSearch({ q: e.target.value || null })}
              className="h-12 w-full border border-sand bg-ink pl-10 pr-3 text-sm text-paper outline-none placeholder:text-paper/30 focus:border-gold"
            />
          </div>

          {types.length > 1 && (
            <Select
              value={typeSlug}
              onChange={(v) => writeSearch({ type: v || null })}
              ariaLabel="Property type"
            >
              <option value="">All types</option>
              {types.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.label} ({t.count})
                </option>
              ))}
            </Select>
          )}

          <Select
            value={bedrooms}
            onChange={(v) => writeSearch({ bedrooms: v || null })}
            ariaLabel="Bedrooms"
          >
            <option value="">Beds</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={String(n)}>
                {n}+ Beds
              </option>
            ))}
          </Select>

          <Select
            value={bathrooms}
            onChange={(v) => writeSearch({ bathrooms: v || null })}
            ariaLabel="Bathrooms"
          >
            <option value="">Baths</option>
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={String(n)}>
                {n}+ Baths
              </option>
            ))}
          </Select>

          {showPeriod && (
            <div className="flex" role="group" aria-label="Rental period">
              {(
                [
                  ["", "All"],
                  ["month", "Monthly"],
                  ["day", "Daily"],
                ] as const
              ).map(([v, label]) => {
                const on = period === v;
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={on}
                    onClick={() => writeSearch({ period: v || null })}
                    className={cn(
                      "-ml-px h-12 whitespace-nowrap border px-4 text-xs font-semibold uppercase tracking-[0.14em] transition-colors first:ml-0",
                      on
                        ? "relative border-paper bg-paper text-ink"
                        : "border-sand bg-ink text-paper/60 hover:text-paper",
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}

          {zones.length > 1 && (
            <Select
              value={areaSlug}
              onChange={(v) => writeSearch({ area: v || null })}
              ariaLabel="Zone"
            >
              <option value="">All zones</option>
              {zones.map(({ area, count }) => (
                <option key={area.slug} value={area.slug}>
                  {area.name} ({count})
                </option>
              ))}
            </Select>
          )}

          {intent === "all" ? (
            <p className="text-xs text-paper/40">
              Pick For Sale or For Rent to filter by price
            </p>
          ) : (
            <div key={`${intent}-${resetKey}`} className="contents">
              <PriceRangeFields
                listingType={intent}
                minPrice={minPrice}
                maxPrice={maxPrice}
                onChange={(u) => writeSearch(u)}
              />
            </div>
          )}

          {FILTERABLE_AMENITIES.filter(
            (a) => intent === "rent" || a.flag !== "short-term",
          ).map(({ flag, label }) => {
            const on = amenities.includes(flag);
            return (
              <button
                key={flag}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  const next = on
                    ? amenities.filter((a) => a !== flag)
                    : [...amenities, flag];
                  writeSearch({ has: next.join(",") || null });
                }}
                className={cn(
                  "h-12 whitespace-nowrap border px-4 text-xs font-semibold uppercase tracking-[0.14em] transition-colors",
                  on
                    ? "border-paper bg-paper text-ink"
                    : "border-sand bg-ink text-paper/60 hover:text-paper",
                )}
              >
                {label}
              </button>
            );
          })}

          <Select
            value={sort}
            onChange={(v) => writeSearch({ sort: v === "newest" ? null : v })}
            ariaLabel="Sort"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price ↑</option>
            <option value="price-desc">Price ↓</option>
          </Select>

          {filtered && (
            <button
              type="button"
              onClick={() => {
                writeSearch({
                  for: null,
                  price: null,
                  area: null,
                  minPrice: null,
                  maxPrice: null,
                  sort: null,
                  q: null,
                  type: null,
                  bedrooms: null,
                  bathrooms: null,
                  period: null,
                  has: null,
                });
                setResetKey((n) => n + 1);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-gold-dark hover:text-paper"
            >
              <X className="h-3.5 w-3.5" /> Clear
            </button>
          )}
        </div>
      </div>

      <p className="mt-6 text-sm text-paper/60">
        Showing <span className="font-semibold text-paper">{shown.length}</span>{" "}
        {shown.length === 1 ? "listing" : "listings"}
        {matching.length > shown.length ? ` of ${matching.length}` : ""} from the
        last {days} days
        {filtered && <span className="text-paper/40"> · filtered</span>}
      </p>

      <div className="mt-6">
        <PropertyGrid
          properties={shown}
          emptyMessage={
            filtered
              ? "Nothing new matches those filters this period. Try a wider price range, another zone, or This Month."
              : emptyMessage
          }
        />
      </div>
    </>
  );
}

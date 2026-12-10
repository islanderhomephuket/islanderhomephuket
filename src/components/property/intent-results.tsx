"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState, useTransition, type ReactNode } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { AreaInfo } from "@/lib/constants";
import type { Property } from "@/lib/types";
import { FILTERABLE_AMENITIES } from "@/lib/amenities";
import { normalizePropertyType } from "@/lib/property-type-pages";
import {
  applyListingFilters,
  isFiltering,
  parseListingFilters,
  rentPeriodOf,
} from "@/lib/listing-filters";
import { cn } from "@/lib/utils";
import { PriceRangeFields, Select } from "./property-filters";
import { PropertyGrid } from "./property-grid";

/**
 * Filter bar + results for the feature pages (`/rent/pool-villas` …): zone,
 * monthly vs nightly, a min–max price and sort. It filters the listing set the
 * static page already shipped, in the browser, and writes the choice to the
 * query string so a filtered view can be shared.
 */
export function IntentResults({
  properties,
  areas,
  listingType,
  noun,
  unfiltered,
  full = false,
}: {
  properties: Property[];
  /** Only the zones that actually have a listing on this page. */
  areas: AreaInfo[];
  listingType: "sale" | "rent";
  noun: string;
  /**
   * What the page shows before anyone narrows anything — the area-grouped view
   * on /rent/condos, for instance. The flat, filtered grid takes over the
   * moment a filter is set, and comes back to this when they clear it.
   */
  unfiltered?: ReactNode;
  /**
   * The whole filter set — name/project/reference search, bedrooms, bathrooms
   * and the amenity toggles on top of zone, price and sort — folded behind a
   * "Filters" button on phones. /buy/condos since 10/12/2026.
   */
  full?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [openMobile, setOpenMobile] = useState(false);
  /**
   * The search box holds its own text so typing stays instant while the URL
   * catches up in a transition, and follows the query string whenever that
   * changes from outside — which is what Clear does. Remounting it on a key
   * was not enough: the remount happens before the transition has dropped
   * ?q=, so the box came back with the word still in it.
   */
  const queryParam = params.get("q") ?? "";
  const [queryText, setQueryText] = useState(queryParam);
  const [lastQueryParam, setLastQueryParam] = useState(queryParam);
  if (lastQueryParam !== queryParam) {
    setLastQueryParam(queryParam);
    setQueryText(queryParam);
  }

  const setParam = useCallback(
    (updates: Record<string, string | undefined>) => {
      const next = new URLSearchParams(params.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (v) next.set(k, v);
        else next.delete(k);
      });
      const qs = next.toString();
      startTransition(() => {
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      });
    },
    [params, pathname, router],
  );

  const filters = useMemo(() => {
    const f = parseListingFilters(new URLSearchParams(params.toString()));
    return full ? f : { ...f, query: undefined };
  }, [params, full]);
  const searching = isFiltering(filters);
  const results = useMemo(
    () => (searching ? applyListingFilters(properties, filters, listingType) : properties),
    [searching, properties, filters, listingType],
  );

  /**
   * The property types actually on this page, commonest first. On /buy/condos
   * every listing is a condominium and the select would be a dead control, so
   * it only appears where the page really does mix types.
   */
  const types = useMemo(() => {
    const seen = new Map<string, { label: string; n: number }>();
    for (const p of properties) {
      const value = normalizePropertyType(p.property_type);
      if (!value) continue;
      const hit = seen.get(value);
      if (hit) hit.n += 1;
      else seen.set(value, { label: p.property_type, n: 1 });
    }
    return [...seen]
      .map(([value, v]) => ({ value, label: v.label, n: v.n }))
      .sort((a, b) => b.n - a.n);
  }, [properties]);

  const rent = listingType === "rent";
  const hasDaily = rent && properties.some((p) => rentPeriodOf(p) === "day");
  const hasMonthly = rent && properties.some((p) => rentPeriodOf(p) === "month");
  const showPeriod = hasDaily && hasMonthly;
  const priceSuffix =
    filters.period === "day" ? "/night" : filters.period === "month" ? "/mo" : "";

  // `?has=pool,furnished` — the same parameter as the /buy and /rent filter bar.
  const activeAmenities = new Set((params.get("has") ?? "").split(",").filter(Boolean));
  const toggleAmenity = (flag: string) => {
    const next = new Set(activeAmenities);
    if (next.has(flag)) next.delete(flag);
    else next.add(flag);
    setParam({ has: [...next].join(",") });
  };

  const fields = (
    <>
      {full && (
        <div className="relative min-w-[14rem] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/40" />
          <input
            type="search"
            value={queryText}
            placeholder="Search by name, project, reference…"
            onChange={(e) => {
              setQueryText(e.target.value);
              setParam({ q: e.target.value });
            }}
            className="h-12 w-full border border-sand bg-ink pl-10 pr-3 text-sm text-paper outline-none placeholder:text-paper/30 focus:border-gold"
          />
        </div>
      )}

      {areas.length > 1 && (
        <Select
          value={filters.area ?? ""}
          onChange={(v) => setParam({ area: v })}
          ariaLabel="Zone"
        >
          <option value="">All zones</option>
          {areas.map((a) => (
            <option key={a.slug} value={a.slug}>
              {a.name}
            </option>
          ))}
        </Select>
      )}

      {full && types.length > 1 && (
        <Select
          value={params.get("propertyType") ?? ""}
          onChange={(v) => setParam({ propertyType: v })}
          ariaLabel="Property type"
        >
          <option value="">All types</option>
          {types.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label} ({t.n})
            </option>
          ))}
        </Select>
      )}

      {full && (
        <>
          <Select
            value={params.get("bedrooms") ?? ""}
            onChange={(v) => setParam({ bedrooms: v })}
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
            value={params.get("bathrooms") ?? ""}
            onChange={(v) => setParam({ bathrooms: v })}
            ariaLabel="Bathrooms"
          >
            <option value="">Baths</option>
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={String(n)}>
                {n}+ Baths
              </option>
            ))}
          </Select>
        </>
      )}

      {showPeriod && (
        <div className="flex" role="group" aria-label="Rental period">
          {(
            [
              ["", "All"],
              ["month", "Monthly"],
              ["day", "Daily"],
            ] as const
          ).map(([v, label]) => {
            const on = (filters.period ?? "") === v;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={on}
                onClick={() => setParam({ period: v })}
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

      {/* Keyed on the period so the placeholder (/mo, /night) refreshes. */}
      <div key={filters.period ?? "all"} className="contents">
        <PriceRangeFields
          listingType={listingType}
          suffix={rent ? priceSuffix : ""}
          minPrice={params.get("minPrice") ?? ""}
          maxPrice={params.get("maxPrice") ?? ""}
          onChange={setParam}
        />
      </div>

      {full &&
        FILTERABLE_AMENITIES.filter((a) => rent || a.flag !== "short-term").map(
          ({ flag, label }) => (
            <button
              key={flag}
              type="button"
              onClick={() => toggleAmenity(flag)}
              aria-pressed={activeAmenities.has(flag)}
              className={cn(
                "h-12 whitespace-nowrap border px-4 text-xs font-semibold uppercase tracking-[0.14em] transition-colors",
                activeAmenities.has(flag)
                  ? "border-paper bg-paper text-ink"
                  : "border-sand bg-ink text-paper/60 hover:text-paper",
              )}
            >
              {label}
            </button>
          ),
        )}

      <Select
        value={params.get("sort") ?? "newest"}
        onChange={(v) => setParam({ sort: v === "newest" ? "" : v })}
        ariaLabel="Sort"
      >
        <option value="newest">Newest</option>
        <option value="price-asc">Price ↑</option>
        <option value="price-desc">Price ↓</option>
      </Select>

      {searching && (
        <button
          type="button"
          onClick={() => router.replace(pathname, { scroll: false })}
          className="inline-flex items-center justify-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-gold-dark hover:text-paper"
        >
          <X className="h-3.5 w-3.5" /> Clear
        </button>
      )}
    </>
  );

  return (
    <>
      {full ? (
        <div className={cn(isPending && "opacity-70")}>
          <div className="hidden flex-wrap items-center gap-3 border border-sand bg-charcoal p-4 lg:flex">
            {fields}
          </div>
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setOpenMobile((v) => !v)}
              className="inline-flex h-12 w-full items-center justify-center gap-2 border border-sand bg-ink text-sm font-semibold uppercase tracking-[0.16em] text-paper"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters{searching ? " · Active" : ""}
            </button>
            {openMobile && (
              <div className="mt-3 flex flex-col gap-3 border border-sand bg-charcoal p-4">
                {fields}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div
          className={cn(
            "flex flex-wrap items-center gap-3 border border-sand bg-charcoal p-4",
            isPending && "opacity-70",
          )}
        >
          {fields}
        </div>
      )}

      {searching && (
        <p className="mt-6 text-sm text-paper/60">
          <span className="tabular-nums text-paper">{results.length}</span> of{" "}
          {properties.length} {noun} match
        </p>
      )}

      <div className="mt-6">
        {!searching && unfiltered ? (
          unfiltered
        ) : (
          <PropertyGrid
            properties={results}
            emptyMessage={
              searching
                ? `No ${noun} match those filters. Try a wider price range, or clear the filters.`
                : `No ${noun} on the books at the moment.`
            }
          />
        )}
      </div>
    </>
  );
}

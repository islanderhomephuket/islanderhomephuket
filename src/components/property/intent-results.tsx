"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useTransition, type ReactNode } from "react";
import { X } from "lucide-react";
import type { AreaInfo } from "@/lib/constants";
import type { Property } from "@/lib/types";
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
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();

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
    return { ...f, query: undefined };
  }, [params]);
  const searching = isFiltering(filters);
  const results = useMemo(
    () => (searching ? applyListingFilters(properties, filters, listingType) : properties),
    [searching, properties, filters, listingType],
  );

  const rent = listingType === "rent";
  const hasDaily = rent && properties.some((p) => rentPeriodOf(p) === "day");
  const hasMonthly = rent && properties.some((p) => rentPeriodOf(p) === "month");
  const showPeriod = hasDaily && hasMonthly;
  const priceSuffix =
    filters.period === "day" ? "/night" : filters.period === "month" ? "/mo" : "";

  return (
    <>
      <div
        className={cn(
          "flex flex-wrap items-center gap-3 border border-sand bg-charcoal p-4",
          isPending && "opacity-70",
        )}
      >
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
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-gold-dark hover:text-paper"
          >
            <X className="h-3.5 w-3.5" /> Clear
          </button>
        )}
      </div>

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

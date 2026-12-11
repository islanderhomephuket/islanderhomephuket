"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { PropertyGrid } from "@/components/property/property-grid";
import { VisaGuideLink } from "@/components/property/visa-guide-link";
import { SectionHeading } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import type { Property } from "@/lib/types";
import { cn } from "@/lib/utils";

export type TabId =
  | "band"
  | "newest-buy"
  | "reduced"
  | "investment"
  | "hotels"
  | "condo-investment"
  | "rent-pool"
  | "newest-rent";

interface Tab {
  /** The pill. Short enough that the whole row fits on one line at xl. */
  label: string;
  /** Pill text below xl, where the full labels would not fit side by side. */
  shortLabel?: string;
  /** Show every card, not the six the other tabs stop at below 1920px. */
  showAll?: boolean;
  /** The hand-picked covers with the headline burned over the photo. */
  signature?: boolean;
  kicker: string;
  title: string;
  description: string;
  /** Add the one-line link to the visa guide under the heading. */
  guide?: boolean;
  /** Where "View all" goes for this tab. */
  href: string;
  viewAll: string;
  /** The same link again, under the grid, for anyone who scrolled past the top one. */
  more: string;
  empty: string;
}

export const TAB_DEFS: Record<TabId, Tab> = {
  band: {
    label: "฿10–20M",
    showAll: true,
    signature: true,
    kicker: "For Sale",
    title: "Pool villas 10–20M in Phuket",
    description:
      "Discover carefully selected private pool villas across Phuket, from modern family homes to investment-ready properties.",
    href: "/buy/pool-villas",
    viewAll: "See all pool villas",
    more: "More pool villas for sale",
    empty: "No pool villas in this range right now. Browse everything for sale instead.",
  },
  "newest-buy": {
    label: "New Listings",
    shortLabel: "New",
    kicker: "This Week",
    title: "New for sale this week",
    description:
      "Villas, condos and houses listed for sale in the last seven days, newest first — before they have been around long enough for everyone to have seen them.",
    href: "/newest?for=sale",
    viewAll: "See all new listings",
    more: "More new listings",
    empty:
      "Nothing new for sale in the last seven days. Browse everything for sale instead.",
  },
  reduced: {
    label: "Price Reduced",
    shortLabel: "Reduced",
    kicker: "For Sale",
    title: "Price reduced in Phuket",
    description:
      "Homes whose owners have cut the asking price. Both figures come from the owner's own instruction — the old price is shown beside the new one, and nothing appears here without it.",
    href: "/buy",
    viewAll: "See everything for sale",
    more: "More properties for sale",
    empty: "No reduced prices on the books right now. Browse everything for sale instead.",
  },
  investment: {
    guide: true,
    label: "Property Investment",
    shortLabel: "Investment",
    kicker: "For Sale",
    title: "Property investment in Phuket",
    description:
      "Villas, houses and hotels bought for what they earn: a business already trading, a tenant already paying, or a rent the owner has put on record. Condominiums have a tab of their own.",
    href: "/buy",
    viewAll: "See everything for sale",
    more: "More properties for sale",
    empty:
      "No income-producing properties on the books right now. Browse everything for sale instead.",
  },
  hotels: {
    label: "Hotels",
    kicker: "For Sale",
    title: "Hotels and resorts for sale in Phuket",
    description:
      "Whole hotels and resorts, bought as a going concern: the rooms, the licence and the trading history come with the building. Every one of them is also on the hotels page, with what to ask before you sign.",
    href: "/buy/hotels",
    viewAll: "See all hotels for sale",
    more: "More hotels for sale",
    empty: "No hotels on the market right now. Browse everything for sale instead.",
  },
  "condo-investment": {
    guide: true,
    label: "Condo Investment",
    shortLabel: "Condos",
    kicker: "For Sale",
    title: "Condo investments in Phuket",
    description:
      "Condominiums bought to let: a tenant already in place, or a rent the owner has stated. Where both that rent and the asking price are known, the gross yield is shown beside them.",
    href: "/buy/condos",
    viewAll: "See all condos for sale",
    more: "More condos for sale",
    empty: "No investment condos on the books right now. Browse all condos instead.",
  },
  "rent-pool": {
    label: "Pool Villas from 60K",
    shortLabel: "From 60K",
    showAll: true,
    kicker: "For Rent",
    title: "Pool villas for rent from 60K a month",
    description:
      "Villas with a pool of their own, available now and priced from THB 60,000 a month on a year's lease. Eight here, the other fifty-odd - holiday villas by the night among them - a click away.",
    href: "/rent/pool-villas",
    viewAll: "See all pool villas for rent",
    more: "More pool villas for rent",
    empty: "No pool villas available to rent right now. Browse everything for rent instead.",
  },
  "newest-rent": {
    label: "New Rentals",
    shortLabel: "New",
    kicker: "This Week",
    title: "New rentals this week",
    description:
      "Every home added to the site for rent in the last seven days, newest first — the units owners are answering messages about right now.",
    href: "/newest?for=rent",
    viewAll: "See all new rentals",
    more: "More new rentals",
    empty:
      "No new rentals in the last seven days. Browse everything for rent instead.",
  },
};

/**
 * A block of listings with a row of pills over it.
 *
 * The homepage runs two of these: the five sale categories, then the rentals.
 * They were one block of four until 10/12/2026, when the sale side grew to
 * five and keeping a rental among them stopped making sense — whoever is
 * reading "price reduced" and "property investment" is not the person asking what came
 * in to rent this week.
 *
 * Every list is prepared on the server, so switching tabs costs nothing, but
 * only the open one is rendered: putting all five grids in the HTML would add
 * dozens of cover photos to the homepage's weight for links the hubs already
 * carry.
 */
export function HomeListingTabs({
  tabs,
  sets,
}: {
  tabs: TabId[];
  sets: Partial<Record<TabId, Property[]>>;
}) {
  const [active, setActive] = useState<TabId>(tabs[0]);
  const tab = TAB_DEFS[active] ?? TAB_DEFS[tabs[0]];
  const properties = sets[active] ?? [];
  const count = (id: TabId) => (sets[id] ?? []).length;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <SectionHeading
            kicker={tab.kicker}
            title={tab.title}
            description={tab.description}
          />
          {tab.guide && <VisaGuideLink />}
        </div>
        <ButtonLink href={tab.href} variant="outline" className="shrink-0">
          {tab.viewAll} <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </div>

      <div
        role="group"
        aria-label="Which listings to show"
        // Full width up to a limit, with the pills sharing it equally: this is
        // the switch the homepage is built around, and at pill size it read as
        // a footnote under the heading. An odd pill count would leave a hole
        // in the two-column phone layout, so the last one spans both.
        className="mt-10 grid w-full max-w-6xl grid-cols-2 gap-1.5 rounded-3xl border border-paper/15 bg-charcoal p-1.5 [&>*:last-child:nth-child(odd)]:col-span-2 sm:flex sm:rounded-full sm:[&>*:last-child:nth-child(odd)]:col-span-1"
      >
        {tabs.map((id) => {
          const t = TAB_DEFS[id];
          const isActive = id === active;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActive(id)}
              aria-pressed={isActive}
              className={cn(
                // Up to five pills: a grid below sm, one line above. At 375px
                // the labels are longest, so the mobile padding and tracking
                // stay tight.
                "whitespace-nowrap rounded-full sm:flex-auto px-2 py-3 text-[0.62rem] font-semibold uppercase tracking-[0.04em] transition-colors sm:px-4 sm:py-4 sm:text-sm sm:tracking-[0.12em]",
                isActive ? "bg-paper text-ink" : "text-paper/55 hover:text-paper",
              )}
            >
              {t.shortLabel ? (
                <>
                  <span className="xl:hidden">{t.shortLabel}</span>
                  <span className="hidden xl:inline">{t.label}</span>
                </>
              ) : (
                t.label
              )}
              <span
                className={cn(
                  "ml-2 tabular-nums",
                  isActive ? "text-ink/55" : "text-paper/35",
                )}
              >
                {/* Cards past the sixth are hidden below 1920px, so the pill
                    has to say six there — a count that does not match the
                    cards under it is worse than no count. */}
                <span className="3xl:hidden">
                  {t.showAll ? count(id) : Math.min(count(id), 6)}
                </span>
                <span className="hidden 3xl:inline">{count(id)}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-10">
        <PropertyGrid
          properties={properties}
          emptyMessage={tab.empty}
          sixUpBelowWide={!tab.showAll}
          signature={!!tab.signature}
        />
      </div>

      {/* The top "View all" scrolls out of sight behind six cards; whoever read
          to the bottom of the grid is the one who wants the rest of the list. */}
      {properties.length > 0 && (
        <div className="mt-10 flex justify-center">
          <ButtonLink href={tab.href} variant="outline" className="w-full max-w-sm justify-center">
            {tab.more} <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      )}
    </>
  );
}

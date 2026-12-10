"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { PropertyGrid } from "@/components/property/property-grid";
import { SectionHeading } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import type { Property } from "@/lib/types";
import { cn } from "@/lib/utils";

type TabId = "signature" | "newest-rent" | "newest-buy" | "luxury-rent";

interface Tab {
  id: TabId;
  /** The pill. Short enough that both fit on one line at 375px. */
  label: string;
  /** Pill text below xl (at 1024px the full label overflowed by 14px), where the full label would not fit beside the other three. */
  shortLabel?: string;
  /** Show every card, not the six the other tabs stop at below 1920px. */
  showAll?: boolean;
  kicker: string;
  title: string;
  description: string;
  /** Where "View all" goes for this tab. */
  href: string;
  viewAll: string;
  /** The same link again, under the grid, for anyone who scrolled past the top one. */
  more: string;
  empty: string;
}

const TABS: Tab[] = [
  {
    id: "signature",
    label: "Pool Villas for Sale 10-20M",
    shortLabel: "Sale 10-20M",
    // Eight cards, so none of them is hidden below 1920px the way the
    // six-up rule would hide the last two.
    showAll: true,
    kicker: "For Sale",
    title: "Pool villas for sale in Phuket, THB 10-20M",
    description:
      "Hand-picked villas with their own pool between THB 10M and THB 20M - the band where a brand-new villa with a private pool is still within reach.",
    href: "/buy/pool-villas",
    viewAll: "See all pool villas",
    more: "More pool villas for sale",
    empty: "No pool villas in this range right now. Browse everything for sale instead.",
  },
  {
    // Second pill, renamed 10/12/2026: "Luxury" said nothing a price does not
    // say better, and the number is what a renter is actually sorting on.
    id: "luxury-rent",
    label: "Pool Villas for Rent from 65K",
    shortLabel: "Rent from 65K",
    showAll: true,
    kicker: "For Rent",
    title: "Pool villas for rent from 65K a month",
    description:
      "Every villa with its own private pool that is available to rent right now, priciest first - long lets from THB 65,000 a month, plus holiday villas priced by the night.",
    href: "/rent/pool-villas",
    viewAll: "See all pool villas for rent",
    more: "More pool villas for rent",
    empty: "No pool villas available to rent right now. Browse everything for rent instead.",
  },
  {
    id: "newest-rent",
    label: "Newest Rent",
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
  {
    id: "newest-buy",
    label: "Newest Buy",
    kicker: "This Week",
    title: "New for sale this week",
    description:
      "Villas, condos and houses listed for sale in the last seven days, newest first — before they have been around long enough for everyone to have seen them.",
    href: "/newest?for=sale",
    viewAll: "See all new sales",
    more: "More new sales",
    empty:
      "Nothing new for sale in the last seven days. Browse everything for sale instead.",
  },
];

/**
 * The homepage's listings block, as four tabs.
 *
 * Signature is a hand-picked set that changes rarely; the second tab answers
 * the question most visitors actually arrive with — what came in this week that
 * I can rent. Both lists are prepared on the server, so switching tabs costs
 * nothing, but only the open one is rendered: putting both grids in the HTML
 * would add six more cover photos to the homepage's weight for six links that
 * the area hubs and /newest already carry.
 */
export function HomeListingTabs({
  signature,
  newestRent,
  newestBuy,
  luxuryRent,
}: {
  signature: Property[];
  newestRent: Property[];
  newestBuy: Property[];
  luxuryRent: Property[];
}) {
  const [active, setActive] = useState<TabId>("signature");
  const tab = TABS.find((t) => t.id === active) ?? TABS[0];
  const sets: Record<TabId, Property[]> = {
    signature,
    "newest-rent": newestRent,
    "newest-buy": newestBuy,
    "luxury-rent": luxuryRent,
  };
  const properties = sets[active];
  const counts: Record<TabId, number> = {
    signature: signature.length,
    "newest-rent": newestRent.length,
    "newest-buy": newestBuy.length,
    "luxury-rent": luxuryRent.length,
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          kicker={tab.kicker}
          title={tab.title}
          description={tab.description}
        />
        <ButtonLink href={tab.href} variant="outline" className="shrink-0">
          {tab.viewAll} <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </div>

      <div
        role="group"
        aria-label="Which listings to show"
        // Full width up to a limit, with the pills sharing it equally: this is
        // the switch the homepage is built around, and at pill size it read as
        // a footnote under the heading.
        className="mt-10 grid w-full max-w-6xl grid-cols-2 gap-1.5 rounded-3xl border border-paper/15 bg-charcoal p-1.5 sm:flex sm:rounded-full"
      >
        {TABS.map((t) => {
          const isActive = t.id === active;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActive(t.id)}
              aria-pressed={isActive}
              className={cn(
                // Four pills: a 2x2 grid below sm, one line above. At 375px the
                // labels are longest, so the mobile padding and tracking stay tight.
                "whitespace-nowrap rounded-full sm:flex-auto px-2 py-3 text-[0.62rem] font-semibold uppercase tracking-[0.04em] transition-colors sm:px-6 sm:py-4 sm:text-sm sm:tracking-[0.16em]",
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
                {/* Six of the eight are hidden below 1920 px, so the pill has
                    to say six there — a count that does not match the cards
                    under it is worse than no count. */}
                <span className="3xl:hidden">{t.showAll ? counts[t.id] : Math.min(counts[t.id], 6)}</span>
                <span className="hidden 3xl:inline">{counts[t.id]}</span>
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
          signature={active === "signature"}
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

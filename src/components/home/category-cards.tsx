import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import {
  isLongTermCondo,
  isLuxuryLongTerm,
  isLuxuryShortTerm,
  isVillaOrHouse,
} from "@/lib/feature-pages";
import { matchesIntent } from "@/lib/seo";
import type { Property } from "@/lib/types";

/**
 * The four ways people arrive at this book, as the first thing under the hero.
 *
 * Until now the homepage asked a visitor to scroll through signature listings
 * and then pick an area, which only helps someone who already knows where they
 * want to be. Nearly everyone knows the other two things first: whether they
 * are renting or buying, and for how long. These cards answer that in one
 * click and drop straight onto real inventory — each href is a listing page
 * that already exists and already filters itself, so there is no landing page
 * in between.
 *
 * The photograph on each card is the cover of the dearest live listing in that
 * category, so the picture is always something we can actually show, and the
 * count under the title is the same number the page itself will display.
 */
type Category = {
  title: string;
  href: string;
  blurb: string;
  /** Which live listings belong here, for the count and the photograph. */
  match: (p: Property) => boolean;
  /** A photo to fall back on while a category is empty. */
  fallback: string;
};

const CATEGORIES: Category[] = [
  {
    title: "Short-Term Luxury",
    href: "/rent/luxury-short-term",
    blurb: "Private pool villas by the night, week or season",
    match: (p) => matchesIntent(p, "rent") && isLuxuryShortTerm(p),
    fallback: "/properties/villa-1.webp",
  },
  {
    title: "Long-Term Luxury",
    href: "/rent/luxury-long-term",
    blurb: "Villas on a yearly contract, ฿100,000 a month and up",
    match: (p) => matchesIntent(p, "rent") && isLuxuryLongTerm(p),
    fallback: "/properties/villa-2.webp",
  },
  {
    title: "Condo for Long Term",
    href: "/rent/long-term-condos",
    blurb: "Managed buildings across the island, yearly leases",
    match: (p) => matchesIntent(p, "rent") && isLongTermCondo(p),
    fallback: "/properties/interior-3.jpg",
  },
  {
    // Was "Property for Sale" until 10/12/2026. The sale book has five tabs
    // of its own further down the page and its own link in the header; this
    // slot does more work as the one rental card that is not about luxury or
    // condos - a house to live in, at any budget.
    title: "Houses & Villas for Rent",
    href: "/rent/houses-villas",
    blurb: "Detached homes to live in, from ฿23,000 a month",
    match: (p) => matchesIntent(p, "rent") && isVillaOrHouse(p),
    fallback: "/properties/villa-3.webp",
  },
];

/**
 * The dearest home in the category that has a photograph.
 *
 * Hotels and land are skipped even where they belong to the category, because
 * the picture has to read as a home at a glance and theirs do not: the dearest
 * thing on the sale book is a ฿1.5B resort whose cover is an advertising board
 * with its asking price printed across it, which took over the card and hid
 * the title under it.
 */
const PICTURES_BADLY = /hotel|land/i;

function pickCover(
  properties: Property[],
  match: Category["match"],
  taken: Set<string>,
) {
  const matched = properties
    .filter((p) => match(p) && p.cover_image && !PICTURES_BADLY.test(p.property_type ?? ""))
    // Dearest first, and skip anything an earlier card already shows: the
    // categories overlap, so the priciest villa to rent headed both
    // Short-Term Luxury and Houses & Villas and the grid read as two copies
    // of the same photograph.
    .sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
  return matched.find((p) => !taken.has(p.cover_image!)) ?? matched[0] ?? null;
}

export function CategoryCards({ properties }: { properties: Property[] }) {
  const taken = new Set<string>();
  const cards = CATEGORIES.map((c) => {
    const count = properties.filter(c.match).length;
    const cover = pickCover(properties, c.match, taken)?.cover_image ?? c.fallback;
    taken.add(cover);
    return { ...c, count, cover };
  });

  return (
    <section className="bg-ink py-20 sm:py-24">
      <Container>
        <div className="grid gap-4 sm:grid-cols-2">
          {cards.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="group relative block aspect-[16/10] overflow-hidden rounded-2xl sm:aspect-[4/3] lg:aspect-[16/10]"
            >
              <Image
                src={c.cover}
                alt=""
                fill
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover transition-transform duration-[1.1s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
              />
              {/* Stops are set rather than left to the default thirds: the
                  title sits about 40% up the card, and a midday pool shot or a
                  bright white interior washes it out without this much cover. */}
              <span className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.92)_0%,rgba(0,0,0,0.78)_28%,rgba(0,0,0,0.42)_55%,rgba(0,0,0,0.12)_100%)]" />

              <span className="absolute inset-0 flex flex-col justify-end p-6 sm:p-7">
                <span className="flex items-end justify-between gap-4">
                  <span className="min-w-0">
                    <span className="display-caps block text-[1.35rem] leading-tight text-paper sm:text-[1.7rem]">
                      {c.title}
                    </span>
                    <span className="mt-2 block text-sm text-paper/75">{c.blurb}</span>
                    <span className="mt-3 block text-[0.68rem] font-medium uppercase tracking-[0.18em] text-paper/55">
                      {c.count > 0
                        ? `${c.count} ${c.count === 1 ? "listing" : "listings"}`
                        : "Ask us what is coming"}
                    </span>
                  </span>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-paper/35 text-paper transition-all duration-300 group-hover:border-paper group-hover:bg-paper group-hover:text-ink">
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                </span>
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

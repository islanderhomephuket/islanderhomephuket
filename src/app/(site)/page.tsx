import type { Metadata } from "next";
import { isAvailable } from "@/lib/seo";
import Link from "next/link";
import Image from "next/image";
import { Hero, type HeroSlide } from "@/components/home/hero";
import { BrowseLinks } from "@/components/home/browse-links";
import { PhuketGuidePreview } from "@/components/home/phuket-guide-preview";
import { CtaBand } from "@/components/home/cta-band";
import { CategoryCards } from "@/components/home/category-cards";
import { CantFindBand } from "@/components/property/cant-find-band";
import { Reels } from "@/components/home/reels";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { ZoneCard } from "@/components/property/zone-card";
import { BlogCard } from "@/components/blog/blog-card";
import { AREAS, HERO_SLIDES, HOME_TAB_COUNT } from "@/lib/constants";
import { formatRent, formatTHB } from "@/lib/utils";
import type { Property } from "@/lib/types";
import { HomeListingTabs } from "@/components/home/home-listing-tabs";
import { isForRent, isForSale } from "@/lib/newest-filters";
import { isTenantedNow } from "@/lib/sale-signals";
import { isPropertyTypeMatch, PROPERTY_TYPE_PAGES } from "@/lib/property-type-pages";
import { getAmenityPage, isOnAmenityPage } from "@/lib/amenity-pages";
import {
  getSignatureProperties,
  getBlogPosts,
  getProperties,
  getNewestProperties,
  stripToCardFields,
  NEWEST_DAYS,
} from "@/lib/data";

/**
 * The home page carries the brand query ("islander home phuket") on its own, so
 * its title spends the space on what searchers type — rentals were half the
 * business and were missing from it entirely ("Luxury Real Estate in Phuket").
 */
export const metadata: Metadata = {
  title: { absolute: "Phuket Villas, Houses & Condos for Rent and Sale | Islander Home" },
  description:
    "Long-term rentals and property for sale across Phuket: pool villas, family houses and condos in Bang Tao, Rawai, Chalong, Kathu and more. Ask us on WhatsApp.",
  alternates: { canonical: "/" },
};

/** Behind the enquiry band: the lakefront villa BTA-059, picked by the user. */
const CTA_PHOTO = "https://img.islanderhomephuket.com/cherngtalay-lakefront-pool-villa-485m/14.jpg";

/** Featured listings become the hero's rotating photography + thumbnail rail. */
function toSlides(properties: Property[]): HeroSlide[] {
  return properties
    .filter((p) => Boolean(p.cover_image))
    .slice(0, 5)
    .map((p) => {
      const area = AREAS.find((a) => a.slug === p.area_slug);
      const isRent = p.listing_type === "rent";
      return {
        image: p.cover_image as string,
        title: p.title,
        location: `${area?.name ?? "Phuket"} · ${p.property_type}`,
        price: isRent
          ? formatRent(p.price, p.rent_period)
          : formatTHB(p.price),
        href: `/properties/${p.slug}`,
      };
    });
}

const monthly = (p: Property) =>
  (p.price ?? 0) * (p.rent_period === "day" ? 30 : p.rent_period === "year" ? 1 / 12 : 1);

export default async function HomePage() {
  const [featured, posts, all, newestWeek] = await Promise.all([
    getSignatureProperties(),
    getBlogPosts(),
    getProperties(),
    getNewestProperties(Number.MAX_SAFE_INTEGER, NEWEST_DAYS),
  ]);

  // The two "this week" tabs answer "what is new that I can actually take", so
  // a unit already let or sold has no business in them — unlike the hubs, which
  // keep it visible under its stamp. A "both" listing is new on each side,
  // which is correct: it genuinely is new to a buyer and to a renter.
  const availableThisWeek = newestWeek.filter(isAvailable);
  const newestRent = availableThisWeek.filter(isForRent).slice(0, HOME_TAB_COUNT);
  const newestBuy = availableThisWeek.filter(isForSale).slice(0, HOME_TAB_COUNT);

  /**
   * Pool villas to rent: the same rule as /rent/pool-villas, so the tab and
   * its "View all" page agree.
   *
   * Eight of them, not all 66 (user, 10/12/2026: the list was too long, let
   * them click). Cheapest first, which is the other half of that change: the
   * row is called "from 65K a month" and priciest-first opened it on holiday
   * villas at 135,000 a night. Whoever wants those scrolls the full page.
   */
  const poolVillaPage = getAmenityPage("pool-villas", "rent");
  const luxuryRent = poolVillaPage
    ? all
        .filter((p) => isAvailable(p) && isForRent(p) && isOnAmenityPage(p, poolVillaPage))
        // Nightly holiday villas are priced per night: compare per month.
        .sort((a, b) => monthly(a) - monthly(b))
        .slice(0, HOME_TAB_COUNT)
    : [];

  /**
   * The five sale categories (user brief, 10/12/2026). All of them are sale
   * only — a rental has no business under "price reduced" — and all of them
   * read the signals parsed off the listing's own copy in `lib/sale-signals`.
   * Nothing is inferred: a listing with no old price written down does not
   * appear under Price Reduced, and a condo with no stated rent carries no
   * yield.
   */
  const forSale = all.filter((p) => isAvailable(p) && isForSale(p));

  // The hand-picked eight, kept as they are (user, 10/12/2026). They are the
  // band tab; the rest of the 10-20M stock is a click away on /buy/pool-villas.
  const band = featured;

  const priceReduced = forSale
    .filter((p) => p.signals?.priceReducedFrom)
    // Biggest cut first — that is the only reason anyone opens this tab.
    .sort(
      (a, b) =>
        (b.signals!.priceReducedFrom! - (b.price ?? 0)) -
        (a.signals!.priceReducedFrom! - (a.price ?? 0)),
    )
    .slice(0, HOME_TAB_COUNT);

  // Hotels for sale lead this tab: a running business with its income already
  // in place, which is what an investor opening "tenanted" is after (user,
  // 10/12/2026). Then the homes whose copy says they are sold with a tenant.
  const isHotelSale = (p: (typeof forSale)[number]) => /hotel|resort/i.test(p.property_type);
  const tenanted = [
    ...forSale.filter(isHotelSale).sort((a, b) => (b.price ?? 0) - (a.price ?? 0)),
    ...forSale
      .filter((p) => !isHotelSale(p) && isTenantedNow(p))
      .sort((a, b) => (b.price ?? 0) - (a.price ?? 0)),
  ].slice(0, HOME_TAB_COUNT);

  // Condominiums only: the brief is explicit that no pool villa belongs here.
  const condoPage = PROPERTY_TYPE_PAGES.find((t) => t.slug === "condos");
  const condoInvestment = (
    condoPage ? forSale.filter((p) => isPropertyTypeMatch(p, condoPage)) : []
  )
    // A tenant in place, or a rent the listing states. Both are written in the
    // copy by us; neither is guessed.
    .filter((p) => isTenantedNow(p) || p.signals?.monthlyIncome)
    // The ones we can show a yield for first, best yield at the top; the rest
    // after, cheapest first.
    .sort(
      (a, b) =>
        (b.signals?.grossYield ?? -1) - (a.signals?.grossYield ?? -1) ||
        (a.price ?? 0) - (b.price ?? 0),
    )
    .slice(0, HOME_TAB_COUNT);

  const areaCounts = AREAS.map((a) => ({
    area: a,
    count: all.filter((p) => p.area_slug === a.slug && isAvailable(p)).length,
  }));

  return (
    <>
      <Hero
        slides={HERO_SLIDES.length > 0 ? HERO_SLIDES : toSlides(featured)}
      />

      {/* Rent or buy, short or long — the first question, answered in one click */}
      <CategoryCards properties={all} />

      {/* Five ways into the sale stock */}
      {band.length > 0 && (
        <section className="bg-ink py-24 sm:py-32">
          <Container>
            <HomeListingTabs
              tabs={["band", "newest-buy", "reduced", "tenanted", "condo-investment"]}
              sets={{
                band: stripToCardFields(band),
                "newest-buy": stripToCardFields(newestBuy),
                reduced: stripToCardFields(priceReduced),
                tenanted: stripToCardFields(tenanted),
                "condo-investment": stripToCardFields(condoInvestment),
              }}
            />
          </Container>
        </section>
      )}

      {/* …and the rentals, which are a different search entirely */}
      {(luxuryRent.length > 0 || newestRent.length > 0) && (
        <section className="bg-charcoal py-24 sm:py-32">
          <Container>
            <HomeListingTabs
              tabs={["rent-pool", "newest-rent"]}
              sets={{
                "rent-pool": stripToCardFields(luxuryRent),
                "newest-rent": stripToCardFields(newestRent),
              }}
            />
          </Container>
        </section>
      )}

      {/* The homepage has shown its best; this is for everyone it didn't suit. */}
      <CantFindBand source="shortlist-home" variant="shortlist" tone="ink" />

      <Reels />

      <CtaBand image={CTA_PHOTO} signature />

      {/* Areas */}
      <section className="relative isolate overflow-hidden bg-charcoal py-24 sm:py-32">
        {/* Laem Singh beach photo supplied by the user, darkened so the
            heading and cards stay readable over it. */}
        <Image
          src="/areas/explore-bg.jpg"
          alt=""
          fill
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/75 via-black/45 to-black/40" />
        <Container>
          <SectionHeading
            align="center"
            className="drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)] [&_p]:text-white/90"
            kicker="Explore by Area"
            title="Phuket's finest addresses"
            description="From beachfront Bang Tao to the heritage streets of Old Town, discover the neighbourhood that suits your life."
          />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 3xl:grid-cols-4">
            {areaCounts.map(({ area, count }) => (
              <ZoneCard
                key={area.slug}
                area={area}
                count={count}
                href={`/areas/${area.slug}`}
                onPhoto
              />
            ))}
          </div>
        </Container>
      </section>
      <BrowseLinks />

      <PhuketGuidePreview />

      {/* Journal */}
      {posts.length > 0 && (
        <section className="bg-charcoal py-24 sm:py-32">
          <Container>
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-6">
                <SectionHeading
                  kicker="The Journal"
                  title="Insights & island guides"
                  description="Market intelligence, buying guides and lifestyle stories from the Islander Home team."
                />
                <Link
                  href="/blog"
                  className="shrink-0 text-sm font-semibold uppercase tracking-[0.18em] text-paper/60 transition-colors hover:text-paper"
                >
                  All articles →
                </Link>
              </div>
            </Reveal>
            <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {posts.slice(0, 3).map((post, i) => (
                // The wrapper becomes the grid cell, so it has to carry the
                // full height the cards used to stretch to on their own.
                <Reveal
                  key={post.id}
                  delay={120 + i * 130}
                  className="flex h-full flex-col [&>*]:flex-1"
                >
                  <BlogCard post={post} />
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}

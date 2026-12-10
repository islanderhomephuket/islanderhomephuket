/**
 * `/rent/monthly`, `/rent/near-international-schools`, `/rent/family-homes`,
 * `/buy/freehold`: listings sharing a lease term, location or title type,
 * across every area. See `src/lib/feature-pages.ts` for why they exist.
 */

import { Suspense } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { PropertyGrid } from "@/components/property/property-grid";
import { IntentResults } from "@/components/property/intent-results";
import { ButtonLink } from "@/components/ui/button";
import { MoneyPageGuide, moneyPageMeta } from "@/components/property/money-page-guide";
import { AREAS } from "@/lib/constants";
import { getProperties, stripToCardFields } from "@/lib/data";
import {
  LISTED_FEATURE_PAGES,
  featurePath,
  getFeaturePage,
  type FeaturePage,
} from "@/lib/feature-pages";
import {
  INDEXABLE_MIN_LISTINGS,
  breadcrumbJsonLd,
  listingItemListJsonLd,
  matchesIntent,
  priceRange,
} from "@/lib/seo";
import type { Property } from "@/lib/types";

export async function featureProperties(slug: FeaturePage["slug"]): Promise<Property[]> {
  const f = getFeaturePage(slug);
  return (await getProperties()).filter((p) => matchesIntent(p, f.intent) && f.match(p));
}

export async function featureMetadata(slug: FeaturePage["slug"]) {
  const f = getFeaturePage(slug);
  const properties = await featureProperties(slug);
  const path = featurePath(f);
  return {
    title: f.heading,
    description: `${f.heading}.`,
    ...moneyPageMeta(path, properties),
    alternates: { canonical: path },
    robots:
      f.indexable !== false && properties.length >= INDEXABLE_MIN_LISTINGS
        ? { index: true, follow: true }
        : { index: false, follow: true },
  };
}

export async function FeatureIntentPage({ slug }: { slug: FeaturePage["slug"] }) {
  const f = getFeaturePage(slug);
  const properties = await featureProperties(slug);
  const path = featurePath(f);
  const rent = f.intent === "rent";
  const hub = rent ? { name: "Rent", path: "/rent" } : { name: "Buy", path: "/buy" };
  const noun = rent ? ["rental", "rentals"] : ["property", "properties"];
  const range = priceRange(properties, f.intent);
  const byArea = AREAS.map((area) => ({
    area,
    count: properties.filter((p) => p.area_slug === area.slug).length,
  }))
    .filter((a) => a.count > 0)
    .sort((a, b) => b.count - a.count);

  const breadcrumb = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    hub,
    { name: f.label, path },
  ]);
  const itemList = listingItemListJsonLd(properties, f.heading, path);
  const other = LISTED_FEATURE_PAGES.filter((o) => o.slug !== slug && o.intent === f.intent);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      {properties.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }}
        />
      )}

      <section className="bg-ink pb-12 pt-32">
        <Container>
          <nav className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.14em] text-paper/50">
            <Link href="/" className="hover:text-gold">
              Home
            </Link>
            <span>/</span>
            <Link href={hub.path} className="hover:text-gold">
              {hub.name}
            </Link>
            <span>/</span>
            <span className="text-paper/80">{f.label}</span>
          </nav>
          <h1 className="display-caps mt-4 text-4xl text-paper sm:text-5xl">{f.heading}</h1>
          <p className="mt-4 max-w-2xl text-paper/75">
            {properties.length > 0 ? (
              <>
                {properties.length} {properties.length === 1 ? noun[0] : noun[1]}{" "}
                available{range ? `, ${range}` : ""}, across {byArea.length}{" "}
                {byArea.length === 1 ? "area" : "areas"}.
              </>
            ) : (
              <>
                Nothing on the list matches right now — tell us what you need and we
                will ask owners directly.
              </>
            )}
          </p>
        </Container>
      </section>

      <section className="bg-charcoal py-14">
        <Container>
          {/* The unfiltered grid is the server-rendered fallback, so a
              crawler is still served every listing on the page. */}
          <Suspense
            fallback={
              <PropertyGrid
                properties={properties}
                emptyMessage={`No matching ${noun[1]} at the moment.`}
              />
            }
          >
            <IntentResults
              properties={stripToCardFields(properties)}
              areas={byArea.map((a) => a.area)}
              listingType={rent ? "rent" : "sale"}
              noun={noun[1]}
              full
            />
          </Suspense>

          {byArea.length > 1 && (
            <div className="mt-12">
              <SectionHeading kicker="Where they are" title={`${f.label} by area`} />
              <ul className="mt-6 flex flex-wrap gap-2">
                {byArea.map(({ area, count }) => (
                  <li key={area.slug}>
                    <Link
                      href={`/${f.intent}/${area.slug}`}
                      className="inline-block border border-sand px-4 py-2 text-sm text-paper/80 transition-colors hover:border-gold hover:text-gold"
                    >
                      {area.name} {rent ? "rentals" : "for sale"} <span className="text-paper/40">· {count} here</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-12 flex flex-wrap gap-4">
            {other.map((o) => (
              <ButtonLink key={o.slug} href={featurePath(o)} variant="outline">
                {o.label}
              </ButtonLink>
            ))}
            {rent ? (
              <>
                <ButtonLink href="/rent/pet-friendly" variant="outline">
                  Pet-friendly rentals
                </ButtonLink>
                <ButtonLink href="/rent" variant="outline">
                  All rentals in Phuket
                </ButtonLink>
              </>
            ) : (
              <>
                <ButtonLink href="/buy/villas" variant="outline">
                  Villas for sale
                </ButtonLink>
                <ButtonLink href="/buy/condos" variant="outline">
                  Condos for sale
                </ButtonLink>
                <ButtonLink href="/buy" variant="outline">
                  All property for sale
                </ButtonLink>
              </>
            )}
          </div>
        </Container>
      </section>

      <MoneyPageGuide path={path} properties={properties} rent={rent} />
    </>
  );
}

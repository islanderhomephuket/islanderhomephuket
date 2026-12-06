import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { LISTED_FEATURE_PAGES, featurePath } from "@/lib/feature-pages";
import { Suspense } from "react";
import { PropertyListing } from "@/components/property/listing";
import { TypeLinkRail } from "@/components/property/type-link-rail";
import { BudgetLinkRail } from "@/components/property/budget-link-rail";
import { FaqSection } from "@/components/property/faq-section";
import { CantFindBand } from "@/components/property/cant-find-band";
import { RENT_FAQS } from "@/lib/faq";

export const metadata: Metadata = {
  title: "Properties for Rent in Phuket",
  description:
    "Long-term rental villas, condos and homes in Phuket — fully furnished, private-pool villas and beachside apartments across the island.",
  alternates: { canonical: "/rent" },
};

export default function RentPage() {
  return (
    <Suspense>
      <PropertyListing
        listingType="rent"
        title="Properties for Rent in Phuket"
        subtitle="Settle into island life: handpicked homes on 12-month leases, from beachside apartments to private-pool family villas."
      />
      <section className="bg-ink pt-12">
        <Container>
          <p className="kicker text-gold-light">Long-term homes, families &amp; pets</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {LISTED_FEATURE_PAGES.filter((f) => f.intent === "rent").map((f) => (
              <li key={f.slug}>
                <Link
                  href={featurePath(f)}
                  className="inline-block border border-sand px-4 py-2 text-sm text-paper/80 transition-colors hover:border-gold hover:text-gold"
                >
                  {f.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/rent/pet-friendly"
                className="inline-block border border-sand px-4 py-2 text-sm text-paper/80 transition-colors hover:border-gold hover:text-gold"
              >
                Pet-friendly rentals
              </Link>
            </li>
          </ul>
        </Container>
      </section>
      <TypeLinkRail intent="rent" />
      <BudgetLinkRail intent="rent" />
      {/* No AreaLinkRail here: the zone cards above already link every area page. */}
      {/* The canonical home of this answer set — every other page links back here. */}
      <FaqSection faqs={RENT_FAQS} title="Renting a home in Phuket" />
      {/* Last word on the page: the stock we have that isn't on it. */}
      <CantFindBand source="cant-find-rent" tone="ink" />
    </Suspense>
  );
}

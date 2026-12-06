import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { LISTED_FEATURE_PAGES, featurePath } from "@/lib/feature-pages";
import { Suspense } from "react";
import { PropertyListing } from "@/components/property/listing";
import { AreaLinkRail } from "@/components/property/area-link-rail";
import { TypeLinkRail } from "@/components/property/type-link-rail";
import { BudgetLinkRail } from "@/components/property/budget-link-rail";
import { FaqSection } from "@/components/property/faq-section";
import { CantFindBand } from "@/components/property/cant-find-band";
import { BUY_FAQS } from "@/lib/faq";

export const metadata: Metadata = {
  title: "Properties for Sale in Phuket",
  description:
    "Browse luxury villas, condominiums, townhouses and land for sale across Phuket — sea-view estates, private-pool villas and smart investments.",
  alternates: { canonical: "/buy" },
};

export default function BuyPage() {
  return (
    <Suspense>
      <PropertyListing
        listingType="sale"
        title="Properties for Sale in Phuket"
        subtitle="Own a piece of the island — from turn-key condominiums to landmark sea-view villas across Phuket's most desirable areas."
      />
      <section className="bg-ink pt-12">
        <Container>
          <p className="kicker text-gold-light">Luxury &amp; ownership</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {LISTED_FEATURE_PAGES.filter((f) => f.intent === "buy").map((f) => (
              <li key={f.slug}>
                <Link href={featurePath(f)} className="inline-block border border-sand px-4 py-2 text-sm text-paper/80 transition-colors hover:border-gold hover:text-gold">
                  {f.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/blog/buying-property-in-phuket-guide-for-foreigners" className="inline-block border border-sand px-4 py-2 text-sm text-paper/80 transition-colors hover:border-gold hover:text-gold">
                Buying as a foreigner
              </Link>
            </li>
          </ul>
        </Container>
      </section>
      <TypeLinkRail intent="buy" />
      <BudgetLinkRail intent="buy" />
      <AreaLinkRail intent="buy" />
      {/* The canonical home of this answer set — every other page links back here. */}
      <FaqSection faqs={BUY_FAQS} />
      {/* Last word on the page: the stock we have that isn't on it. */}
      <CantFindBand source="cant-find-buy" tone="ink" />
    </Suspense>
  );
}

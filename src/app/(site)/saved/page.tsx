import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { SavedList } from "@/components/property/saved-list";

/**
 * A page whose content lives in the visitor's browser, so there is nothing
 * here for a crawler to index and nothing it could see if it tried.
 */
export const metadata: Metadata = {
  title: "Saved Properties",
  description:
    "The Phuket villas, houses and condos you've saved — kept on this device, ready to send to us whenever you like.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/saved" },
};

export default function SavedPage() {
  return (
    <>
      <section className="bg-ink pb-10 pt-32">
        <Container>
          <p className="kicker text-gold-light">Your shortlist</p>
          <h1 className="display-caps mt-3 text-4xl text-paper sm:text-5xl">
            Saved properties
          </h1>
          <p className="mt-4 max-w-2xl text-paper/70">
            Everything you&apos;ve hearted, in one place. Saved on this device
            only — no account needed. Send us the list and we&apos;ll come back
            with availability and terms on each one.
          </p>
        </Container>
      </section>

      <section className="bg-charcoal py-12 pb-24">
        <Container>
          <SavedList />
        </Container>
      </section>
    </>
  );
}

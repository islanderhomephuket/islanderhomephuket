/**
 * The homepage band for the visa guide (design B, chosen 11/12/2026).
 *
 * It sits after the browse links and before the three editorial notes, which
 * is where the page stops selling and starts explaining — a reader who has
 * scrolled that far is reading, not shopping, and this is the one question
 * every foreign buyer arrives with.
 *
 * The photograph runs full width under an 80% ink wash. It is that dark on
 * purpose: at a lighter wash the disclaimer under the button stopped being
 * legible, and the disclaimer is the whole reason this band is allowed to
 * mention visas next to property for sale. It is inside the band, under the
 * button, not in a footnote.
 */

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { VISA_DISCLAIMER, VISA_GUIDE_PATH, VISA_GUIDE_PHOTO } from "@/lib/visa-guide";

export function VisaGuideBand() {
  return (
    <section className="relative overflow-hidden py-24 sm:py-32 md:py-36">
      <Image
        src={VISA_GUIDE_PHOTO}
        alt="Lakefront pool villa at Cherng Talay, Phuket, seen from the pool terrace"
        fill
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-ink/80" />

      <Container className="relative text-center">
        <p className="kicker text-paper/60">
          Property ownership &amp; long-term stay
        </p>

        <h2 className="display-caps mx-auto mt-5 max-w-3xl text-[1.9rem] text-paper sm:text-[2.4rem] md:text-[2.7rem]">
          Buy property in Phuket. Understand your visa options.
        </h2>

        <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-paper/80">
          Discover how property ownership and investment may relate to
          long-term stay options in Thailand. Understand the requirements
          before choosing your property.
        </p>

        <div className="mt-9">
          <ButtonLink href={VISA_GUIDE_PATH} variant="outline">
            Explore visa &amp; property guide <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>

        <p className="mx-auto mt-7 max-w-xl text-xs leading-relaxed text-paper/60">
          {VISA_DISCLAIMER}
        </p>
      </Container>
    </section>
  );
}

/**
 * The homepage band for the visa guide.
 *
 * It sits after the browse links and before the three editorial notes, which
 * is where the page stops selling and starts explaining — a reader who has
 * scrolled that far is reading, not shopping, and this is the one question
 * every foreign buyer arrives with.
 *
 * The disclaimer is inside the band, under the button, not in a footnote.
 * A homepage that mentions visas next to property for sale has to say in the
 * same breath that one does not buy the other.
 */

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { VISA_DISCLAIMER, VISA_GUIDE_PATH, VISA_GUIDE_PHOTO } from "@/lib/visa-guide";

export function VisaGuideBand() {
  return (
    <section className="bg-charcoal py-20 sm:py-24">
      <Container>
        <div className="grid items-stretch gap-10 lg:grid-cols-2">
          <div className="relative min-h-[18rem] overflow-hidden lg:min-h-[26rem]">
            <Image
              src={VISA_GUIDE_PHOTO}
              alt="Lakefront pool villa at Cherng Talay, Phuket, seen from the pool terrace"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="flex flex-col justify-center lg:py-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-paper/25" />
              <p className="kicker">Property ownership &amp; long-term stay</p>
            </div>

            <h2 className="display-caps mt-5 text-[1.9rem] text-paper sm:text-[2.4rem]">
              Buy property in Phuket.
              <br />
              Understand your visa options.
            </h2>

            <p className="mt-6 max-w-xl leading-relaxed text-paper/70">
              Discover how property ownership and investment may relate to
              long-term stay options in Thailand. Understand the requirements
              before choosing your property.
            </p>

            <div className="mt-8">
              <ButtonLink href={VISA_GUIDE_PATH} variant="outline">
                Explore visa &amp; property guide{" "}
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>

            <p className="mt-6 max-w-xl text-xs leading-relaxed text-paper/45">
              {VISA_DISCLAIMER}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

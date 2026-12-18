import { Star } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { CONTACT } from "@/lib/constants";

/**
 * Three real reviews, quoted word for word.
 *
 * Nothing here is written by us: each one is copied from the place the person
 * left it, punctuation and all, which is why one of them says "Thanya Ka" and
 * another is in Cyrillic. Tidying the wording would make them read as copy,
 * and the whole value of this band is that they plainly are not.
 *
 * `rating` is only set where the platform actually collected one. Facebook
 * recommendations have no stars, so Jürgen's card shows none rather than five
 * we invented for him.
 *
 * Dates are left off. Two of these arrived this week and one in September
 * 2025; printing them would quietly rank a good review as stale, and the
 * reviews themselves are undated on the page they came from in any case.
 */
const TESTIMONIALS: {
  quote: string;
  name: string;
  meta: string;
  rating?: number;
}[] = [
  {
    quote:
      "This is my second time renting through Thanya at Islander Home Phuket, and I'm glad I came back to her. She's friendly, quick to respond, and made arranging viewings and sorting out the rental details easy. I'd happily recommend her to anyone looking for a place in Phuket!",
    name: "YL",
    meta: "Google review · Local Guide",
    rating: 5,
  },
  {
    quote:
      "We were very happy with our experience working with Thanya Ka. We quickly arranged a meeting and signed the contract on the very same day. Thanya is always available and helps us resolve any issues quickly. She is a lovely, kind and helpful person. We sincerely appreciate everything she has done for us and thank her from the bottom of our hearts! If we return to Thailand, we will definitely choose her again to help us find accommodation. We highly recommend her!",
    name: "Марианна Конюхова",
    meta: "Google review",
    rating: 5,
  },
  {
    quote:
      "I'm grateful to Thanya for helping with my rental – everything went smoothly and without unnecessary hassle. She's very polite, answers all questions, and suggests great options. I highly recommend her to anyone looking for a reliable realtor.",
    name: "Jürgen Lansky",
    meta: "Facebook recommendation",
  },
];

/** Both pills below the cards, kept in one place so they stay identical. */
const LINK_PILL =
  "inline-flex h-12 items-center justify-center rounded-full border border-paper/30 px-8 text-sm font-semibold uppercase tracking-[0.18em] text-paper transition-colors hover:border-paper hover:bg-paper/10";

function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-1" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} className="h-4 w-4 fill-gold text-gold" aria-hidden />
      ))}
    </div>
  );
}

export function Testimonials() {
  return (
    <section className="bg-ink py-24 sm:py-32">
      <Container>
        <Reveal>
          <SectionHeading
            align="center"
            kicker="In their words"
            title="What clients say"
            description="Reviews left on Google and Facebook by people who have rented through us."
          />
        </Reveal>
        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal
              key={t.name}
              delay={i * 130}
              className="flex h-full flex-col [&>*]:flex-1"
            >
              <figure className="flex h-full flex-col rounded-2xl border border-sand bg-charcoal p-8">
                {/* The quote mark does the work a heading would, without
                    taking a line of its own on a card this narrow. */}
                <span
                  aria-hidden
                  className="font-display text-5xl leading-none text-paper/20"
                >
                  &ldquo;
                </span>
                <blockquote className="mt-4 flex-1 text-[0.95rem] leading-relaxed text-paper/75">
                  {t.quote}
                </blockquote>
                <figcaption className="mt-7 border-t border-sand pt-6">
                  {t.rating && <Stars count={t.rating} />}
                  <p
                    className={
                      t.rating
                        ? "mt-3 font-display text-base font-semibold text-paper"
                        : "font-display text-base font-semibold text-paper"
                    }
                  >
                    {t.name}
                  </p>
                  <p className="mt-1.5 text-[0.7rem] font-medium uppercase tracking-[0.14em] text-paper/45">
                    {t.meta}
                  </p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
        {/* Two doors out of this band, both onto the same Google profile.
            "Read all reviews" is what makes the three cards above checkable:
            the same words under Google's name rather than ours. "Add yours"
            answers the kicker — a past client arriving here is the one
            person on the page who has something to leave.

            Neither is a filled button. The enquiry band sits directly below
            and that is what a new visitor should press; a loud review button
            here would argue with it for no gain. No rating or count is
            printed either — the profile carries two reviews today, and a
            number that small reads as thinner than the words do. */}
        <Reveal delay={420}>
          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <a
              href={CONTACT.google}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK_PILL}
            >
              Read all reviews
            </a>
            <a
              href={CONTACT.googleReview}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK_PILL}
            >
              Add yours
            </a>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

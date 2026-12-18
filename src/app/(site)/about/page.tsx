import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { ButtonLink } from "@/components/ui/button";
import { WhatsAppIcon, LineIcon } from "@/components/brand/contact-icons";
import { CONTACT } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Islander Home Phuket is a boutique real estate agency rooted in Phuket, run by Thai founder and property consultant Thanya Wigg — local homes, long-term rentals, luxury villas and investment property.",
  alternates: { canonical: "/about" },
};

/**
 * 2026-12-11. The user liked how a competitor's About page introduces the
 * agency and then the person behind it, but asked for it NOT to look the same
 * ("ไม่ต้องเหมือนเป๊ะ ทำให้แตกต่าง"). So: a split hero with the portrait laid
 * over a listing photo, the agency copy as an editorial two-column spread, one
 * of the user's sentences across a full-width photo, then the personal
 * introduction with the portrait on the right.
 *
 * - Agency copy: the user's own text, word for word, in their order.
 * - Personal copy: 2026-12-18, the user's own bio merged into the first
 *   person. She sent a third-person version ("Thanya brings...") and asked
 *   what I thought; the facts in it were new and worth having (Khon Kaen, six
 *   years in Australia, working directly with owners) but the voice was not —
 *   a page titled "With a Personal Touch" should not switch to a PR bio at
 *   the one point where the reader meets the person. The shorter enquiry-band
 *   intro (ConsultantIntro in cta-band.tsx) is deliberately left alone.
 * - Photos: real listing photos and Thanya's real portrait. No stock, and no
 *   figures that cannot be counted.
 */

// Chosen by the user 2026-12-17 for the introduction. The viewpoint behind her
// is generated, not a place we have been, so nothing on the page names it —
// the caption and the alt text say who she is and stop there.
const PORTRAIT = "/team/thanya-sunset.webp";
const HERO_IMAGE =
  "https://img.islanderhomephuket.com/cherngtalay-lakefront-pool-villa-485m/2.jpg";
const BAND_IMAGE =
  "https://img.islanderhomephuket.com/cherngtalay-lakefront-pool-villa-485m/8.jpg";

const LOOKING_FOR = [
  { label: "A cosy home", href: "/buy" },
  { label: "A long-term rental", href: "/rent" },
  { label: "A holiday villa", href: "/rent/luxury-short-term" },
  { label: "A property investment", href: "/buy" },
];

const outlineBtn =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-paper/30 px-7 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-paper transition-colors hover:border-paper hover:bg-paper/10";

export default function AboutPage() {
  return (
    <>
      {/* Hero: full-width listing photo with the heading over it. The user
          asked (2026-12-11) for this back instead of the split hero, and for
          no portrait up here — the portrait lives in the introduction. */}
      <section className="relative flex min-h-[70vh] items-end overflow-hidden pb-16 pt-32">
        <Image
          src={HERO_IMAGE}
          alt="Lakefront pool villa in Cherng Talay, Phuket — one of our listings"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/25" />
        <Container className="relative">
          <p className="kicker text-paper/70">About Islander Home Phuket</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold leading-[1.08] text-paper sm:text-6xl">
            Real Estate in Phuket, With a Personal Touch
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-paper/85">
            At Islander Home Phuket, we believe finding the right property is
            about more than just buying, selling or renting a home. It&apos;s
            about finding a place that feels right for you.
          </p>
        </Container>
      </section>

      {/* Who we are — editorial spread */}
      <section className="bg-ink py-20 sm:py-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
            <Reveal>
              <p className="kicker">Who we are</p>
              <p className="mt-6 font-display text-2xl leading-snug text-paper sm:text-[2rem]">
                We are a boutique real estate agency rooted in Phuket, offering a
                carefully selected range of properties — from local homes and
                everyday residences to beautiful luxury villas and exclusive
                investment opportunities.
              </p>
            </Reveal>
            <Reveal delay={100}>
              <p className="kicker">What you&apos;re looking for</p>
              <p className="mt-6 text-lg leading-relaxed text-paper/75">
                Whether you&apos;re looking for a cosy home, a long-term rental, a
                holiday villa or a property investment, we take the time to
                understand what you need and help you find the right match.
              </p>
              <ul className="mt-8 divide-y divide-paper/10 border-y border-paper/10">
                {LOOKING_FOR.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="group flex items-center justify-between py-4 text-paper transition-colors hover:text-paper"
                    >
                      <span className="font-display text-lg">{item.label}</span>
                      <ArrowUpRight className="h-5 w-5 text-paper/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-paper" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* How we work — one sentence across a full-width photo */}
      <section className="bg-ink px-2 sm:px-3">
        <div className="relative overflow-hidden rounded-[var(--radius-frame)] py-28 sm:py-36">
          <Image
            src={BAND_IMAGE}
            alt="Lakeside terrace of a Phuket pool villa — one of our listings"
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-ink/70" />
          <Container className="relative">
            <Reveal>
              <div className="mx-auto max-w-3xl text-center">
                <p className="kicker text-paper/70">How we work</p>
                <p className="mt-6 font-display text-2xl leading-snug text-paper sm:text-[2.2rem]">
                  We value honesty, genuine relationships and personal service.
                  No pressure, no unnecessary complications — just friendly
                  advice, local knowledge and dedicated support throughout the
                  process.
                </p>
              </div>
            </Reveal>
          </Container>
        </div>
      </section>

      {/* Meet Thanya — introduction left, portrait right */}
      <section className="bg-ink py-20 sm:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-20">
            <Reveal className="order-2 lg:order-1">
              <p className="kicker">Meet your consultant</p>
              <h2 className="mt-4 font-display text-3xl font-semibold text-paper sm:text-[2.6rem]">
                Hello, I&apos;m Thanya
              </h2>
              <div className="mt-8 space-y-5 text-lg leading-relaxed text-paper/75">
                <p>
                  I&apos;m Thanya, a Thai founder and property consultant.
                  Originally from Khon Kaen, I spent six years living in
                  Australia before building my life and work here in Phuket — so
                  I&apos;m fluent in both Thai and English, and I know the
                  island, its different neighbourhoods, and what makes each area
                  unique.
                </p>
                <p>
                  I work directly with property owners and international
                  clients, which means clear communication on both sides and
                  practical support from the first viewing to the day you move
                  in.
                </p>
                <p>
                  Whether you&apos;re looking to rent, buy, invest, or find a
                  home to enjoy life in Phuket, I&apos;d love to help you find
                  the right place. I believe in making the process personal,
                  straightforward, and as stress-free as possible.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-2">
                {["Thai", "English"].map((l) => (
                  <span
                    key={l}
                    className="rounded-full bg-paper/10 px-4 py-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-paper/80"
                  >
                    {l}
                  </span>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className={outlineBtn}>
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp me
                </a>
                <a href={CONTACT.line} target="_blank" rel="noopener noreferrer" className={outlineBtn}>
                  <LineIcon className="h-4 w-4" /> LINE
                </a>
              </div>
            </Reveal>
            <Reveal delay={100} className="order-1 lg:order-2">
              <figure className="mx-auto max-w-md">
                <div className="relative aspect-[3/4] overflow-hidden rounded-[1.4rem]">
                  <Image
                    src={PORTRAIT}
                    alt="Thanawadee (Thanya) Wigg, founder and property consultant at Islander Home Phuket"
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-5 flex items-baseline justify-between gap-4 border-t border-paper/15 pt-4">
                  <span className="font-display text-lg font-semibold text-paper">
                    Thanawadee (Thanya) Wigg
                  </span>
                  <span className="text-[0.6rem] font-medium uppercase tracking-[0.15em] text-paper/55">
                    Founder & Property Consultant
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Closing line + contact */}
      <section className="border-t border-paper/10 bg-charcoal py-20 sm:py-24">
        <Container>
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="font-display text-2xl leading-snug text-paper sm:text-3xl">
                From the first conversation to the day you receive your keys,
                we&apos;re here to make your property journey in Phuket easier,
                more comfortable and more personal.
              </p>
              <div className="mt-10 flex flex-wrap justify-center gap-3">
                <ButtonLink href="/contact" variant="gold" size="lg">
                  Make an Enquiry
                </ButtonLink>
                <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className={outlineBtn + " h-14"}>
                  <WhatsAppIcon className="h-5 w-5" /> WhatsApp
                </a>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}

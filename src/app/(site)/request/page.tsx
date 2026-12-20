import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Eye, KeyRound } from "lucide-react";
import { Container } from "@/components/ui/container";
import { MatchRequestForm } from "@/components/forms/match-request-form";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Tell Us What You're Looking For — Phuket Property Search",
  description:
    "Can't find the right home on the site? Send us your budget, area, bedrooms, move-in date and how long you need it, and we'll search our own list — including Phuket homes that never get published.",
  alternates: { canonical: "/request" },
  openGraph: {
    title: "Tell us what you're looking for | Islander Home Phuket",
    description:
      "Budget, area, bedrooms, move-in date, length of stay — we'll come back with a shortlist, usually within 24 hours.",
    url: `${SITE.url}/request`,
  },
};

const PROMISES = [
  {
    icon: Eye,
    title: "Homes you can't see online",
    body: "Owners send us houses before they are photographed, and the best long-term rentals are often let from a list that never reaches the website.",
  },
  {
    icon: Clock,
    title: "An answer within 24 hours",
    body: "A real shortlist with prices and availability — not an automated email asking you to browse the site you were just on.",
  },
  {
    icon: KeyRound,
    title: "We deal with the owners",
    body: "Thai and English, direct with the owner or their manager, so what we quote you is what you sign.",
  },
];

export default function RequestPage() {
  return (
    <>
      <section className="bg-ink pb-10 pt-32">
        <Container>
          <p className="kicker text-gold-light">Property search</p>
          <h1 className="display-caps mt-3 max-w-3xl text-4xl text-paper sm:text-5xl">
            Tell us what you&apos;re looking for
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-paper/70">
            A few answers are all we need: your budget, where you want to be,
            how many bedrooms, who it&apos;s for and when you&apos;d move in.
            We&apos;ll do the searching and come back with what fits.
          </p>
        </Container>
      </section>

      <section className="bg-charcoal py-14">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-16">
            <div className="border border-paper/12 bg-ink/60 p-6 sm:p-10">
              <MatchRequestForm source="request-page" />
            </div>

            <aside className="space-y-10">
              {PROMISES.map(({ icon: Icon, title, body }) => (
                <div key={title}>
                  <Icon className="h-6 w-6 text-paper/55" />
                  <h2 className="mt-4 font-display text-lg font-semibold text-paper">
                    {title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-paper/60">
                    {body}
                  </p>
                </div>
              ))}
              <p className="border-t border-paper/10 pt-8 text-sm text-paper/55">
                Would rather browse first?{" "}
                <Link
                  href="/rent"
                  className="text-paper underline underline-offset-4"
                >
                  Rentals
                </Link>{" "}
                ·{" "}
                <Link
                  href="/buy"
                  className="text-paper underline underline-offset-4"
                >
                  For sale
                </Link>
              </p>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}

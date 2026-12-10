"use client";

import { useState } from "react";
import { ArrowRight, ListChecks, SearchX } from "lucide-react";
import { MatchRequestForm } from "@/components/forms/match-request-form";
import { Container } from "@/components/ui/container";
import { CONTACT } from "@/lib/constants";
import { WhatsAppIcon } from "@/components/brand/contact-icons";

/**
 * The end of a grid is where a search either converts or ends.
 *
 * Not every home we have is on the site — owners send them to us before they
 * are photographed, and the best long-term houses are let from a list that
 * never gets published. So the bottom of a listing page says so, and opens the
 * brief form in place rather than sending anyone to another page: the visitor
 * who has just scrolled a grid and found nothing will not click twice.
 */
/**
 * Two ways of asking the same question.
 *
 * "cant-find" is the end of a grid that found nothing. "shortlist" is the
 * homepage, where nobody has searched yet and the offer is advice rather than
 * a wider search — same brief, same `leads` row, same Telegram alert.
 */
const COPY = {
  "cant-find": {
    heading: "Can't find what you're looking for?",
    body: "Not every home we handle is on the website. Tell us your budget, the area, how many bedrooms, when you want to move in and for how long — we'll search our own list and the owners we work with, and come back with a shortlist. Usually within 24 hours.",
    cta: "Tell us what you need",
  },
  shortlist: {
    heading: "Not sure which villa is right for you?",
    body: "Tell us your budget, preferred location and lifestyle. We'll curate three properties that match your requirements — from our own list and from owners who have not advertised yet. Usually within 24 hours.",
    cta: "Get my property shortlist",
  },
} as const;

export function CantFindBand({
  source = "cant-find",
  tone = "charcoal",
  variant = "cant-find",
}: {
  source?: string;
  /** Match whatever section it is sitting in. */
  tone?: "charcoal" | "ink";
  variant?: keyof typeof COPY;
}) {
  const [open, setOpen] = useState(false);
  const copy = COPY[variant];
  const Icon = variant === "shortlist" ? ListChecks : SearchX;

  return (
    <section className={tone === "ink" ? "bg-ink py-20" : "bg-charcoal py-20"}>
      <Container>
        <div className="mx-auto max-w-3xl border border-paper/12 bg-ink/60 px-6 py-12 text-center sm:px-12">
          <Icon className="mx-auto h-9 w-9 text-paper/50" />
          <h2 className="display-caps mt-6 text-[1.7rem] text-paper sm:text-[2.2rem]">
            {copy.heading}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-paper/70">{copy.body}</p>

          {!open && (
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-paper px-8 text-sm font-semibold uppercase tracking-[0.18em] text-ink transition-transform duration-300 hover:-translate-y-0.5"
              >
                {copy.cta} <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={CONTACT.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-14 items-center justify-center gap-2 rounded-full border border-paper/30 px-8 text-sm font-semibold uppercase tracking-[0.18em] text-paper transition-colors hover:border-paper hover:bg-paper/10"
              >
                <WhatsAppIcon className="h-5 w-5" /> WhatsApp
              </a>
            </div>
          )}

          {open && (
            <div className="mt-10 text-left">
              <MatchRequestForm source={source} />
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

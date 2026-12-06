"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Heart, Loader2, RotateCw, Trash2 } from "lucide-react";
import { PropertyCard } from "@/components/property/property-card";
import { ContactForm } from "@/components/forms/contact-form";
import { WhatsAppIcon } from "@/components/brand/contact-icons";
import { ButtonLink } from "@/components/ui/button";
import { clearSaved, removeSaved, useSavedIds } from "@/lib/saved";
import { SITE, whatsappLink } from "@/lib/constants";
import { formatRent, formatTHB } from "@/lib/utils";
import type { Property } from "@/lib/types";

/**
 * The shortlist page's body.
 *
 * The ids come out of localStorage, the rows come from the API, so what a
 * visitor sees is today's price and today's availability — not a snapshot
 * taken whenever they hearted the card. Ids that no longer answer (a listing
 * drafted or removed) are dropped from the store once, so the header count and
 * the grid never disagree.
 */
export function SavedList() {
  const ids = useSavedIds();
  const [properties, setProperties] = useState<Property[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [confirming, setConfirming] = useState(false);
  /** The id set we last asked about, so a removal doesn't refetch everything. */
  const asked = useRef<string>("");

  const key = [...ids].sort().join(",");

  useEffect(() => {
    // Nothing to ask about, and nothing to clear: an empty shortlist renders
    // the empty state below without consulting this at all.
    if (ids.length === 0) return;
    const want = `${key}#${attempt}`;
    if (asked.current === want) return;

    let alive = true;
    fetch("/api/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: [...ids] }),
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((body: { properties?: Property[] }) => {
        if (!alive) return;
        const rows = body.properties ?? [];
        asked.current = want;
        setProperties(rows);
        setFailed(false);
        // Anything that didn't come back is gone from the site; let it go from
        // the shortlist too rather than leaving a count nothing can explain.
        const alivePropertyIds = new Set(rows.map((p) => p.id));
        for (const id of ids) if (!alivePropertyIds.has(id)) removeSaved(id);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });

    return () => {
      alive = false;
    };
    // `key` stands in for the id list; `attempt` is the retry button.
  }, [key, ids, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  if (ids.length === 0) return <Empty />;

  if (failed) {
    return (
      <div className="border border-dashed border-paper/20 px-6 py-20 text-center">
        <p className="text-paper/70">
          We couldn&apos;t load your saved properties just now.
        </p>
        <button
          type="button"
          onClick={retry}
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-paper/30 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-paper hover:border-paper hover:bg-paper/10"
        >
          <RotateCw className="h-4 w-4" /> Try again
        </button>
      </div>
    );
  }

  if (properties === null) {
    return (
      <div className="flex items-center justify-center gap-3 py-24 text-paper/60">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="text-sm uppercase tracking-[0.18em]">
          Loading your shortlist
        </span>
      </div>
    );
  }

  // Newest saved first — the one they were just looking at belongs on top.
  // Filtered against the store as well as fetched from it, so unhearting a
  // card on this page removes it at the click instead of after a round trip.
  const order = new Map(ids.map((id, i) => [id, i]));
  const ordered = properties
    .filter((p) => order.has(p.id))
    .sort((a, b) => (order.get(b.id) ?? 0) - (order.get(a.id) ?? 0));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-paper/60">
          {ordered.length} {ordered.length === 1 ? "property" : "properties"}{" "}
          saved on this device
        </p>
        {/* Two taps rather than a browser dialog: the second tap is the
            confirmation, and it reverts on its own if they walk away. */}
        <button
          type="button"
          onClick={() => {
            if (confirming) {
              clearSaved();
              setConfirming(false);
            } else {
              setConfirming(true);
            }
          }}
          onBlur={() => setConfirming(false)}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-paper/50 transition-colors hover:text-paper"
        >
          <Trash2 className="h-4 w-4" />
          {confirming ? "Tap again to clear" : "Clear all"}
        </button>
      </div>

      <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3 3xl:grid-cols-4">
        {ordered.map((p) => (
          <PropertyCard key={p.id} property={p} />
        ))}
      </div>

      <Shortlist properties={ordered} />
    </div>
  );
}

/** One line per home: what it is, what it costs, and where to read it. */
function shortlistLines(properties: Property[]): string[] {
  return properties.map((p) => {
    const price =
      p.listing_type === "rent"
        ? formatRent(p.price, p.rent_period)
        : formatTHB(p.price);
    const ref = p.reference ? `${p.reference} — ` : "";
    return `${ref}${p.title} (${price}) ${SITE.url}/properties/${p.slug}`;
  });
}

/**
 * The point of a shortlist: sending it.
 *
 * Both roads out are here, because the split in the enquiry log is roughly
 * even — WhatsApp carries the message straight to the phone that answers it,
 * and the form is for the visitor who would rather not hand over a number.
 */
function Shortlist({ properties }: { properties: Property[] }) {
  const [emailing, setEmailing] = useState(false);
  if (properties.length === 0) return null;

  const lines = shortlistLines(properties);
  const intro =
    properties.length === 1
      ? "Hi Islander Home, I'd like more details on this property:"
      : `Hi Islander Home, I've shortlisted ${properties.length} properties and would like more details:`;
  // WhatsApp truncates a very long deep link, so only the first ten travel in
  // the message; the rest come through the form or the reply that follows.
  const message = [intro, "", ...lines.slice(0, 10)].join("\n");

  return (
    <section className="mt-16 border-t border-paper/10 pt-12">
      <h2 className="font-display text-2xl font-semibold text-paper">
        Send us your shortlist
      </h2>
      <p className="mt-3 max-w-xl text-paper/65">
        We&apos;ll come back with availability, the terms on each one, and
        anything comparable you haven&apos;t seen — usually within 24 hours.
      </p>
      <div className="mt-7 flex flex-wrap gap-4">
        <a
          href={whatsappLink(message)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-[#25D366] px-8 text-sm font-semibold uppercase tracking-[0.18em] text-white"
        >
          <WhatsAppIcon className="h-5 w-5" /> Send on WhatsApp
        </a>
        <button
          type="button"
          onClick={() => setEmailing((v) => !v)}
          className="inline-flex h-14 items-center justify-center gap-2 rounded-full border border-paper/30 px-8 text-sm font-semibold uppercase tracking-[0.18em] text-paper transition-colors hover:border-paper hover:bg-paper/10"
        >
          {emailing ? "Close" : "Send by email"}
        </button>
      </div>
      {emailing && (
        <div className="mt-8 max-w-xl border border-paper/12 bg-charcoal p-6 sm:p-8">
          <ContactForm
            compact
            source="saved-shortlist"
            defaultMessage={[intro, "", ...lines].join("\n")}
          />
        </div>
      )}
    </section>
  );
}

function Empty() {
  return (
    <div className="border border-dashed border-paper/20 px-6 py-20 text-center">
      <Heart className="mx-auto h-10 w-10 text-paper/35" />
      <h2 className="mt-5 font-display text-2xl font-semibold text-paper">
        Nothing saved yet
      </h2>
      <p className="mx-auto mt-3 max-w-md text-paper/60">
        Tap the heart on any property and it will wait for you here, on this
        device, for as long as you like — no account, no sign-up.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <ButtonLink href="/rent" variant="gold" size="lg">
          Browse rentals
        </ButtonLink>
        <ButtonLink href="/buy" variant="outline" size="lg">
          Browse for sale
        </ButtonLink>
      </div>
      <p className="mt-8 text-sm text-paper/50">
        Or{" "}
        <Link href="/request" className="text-paper underline underline-offset-4">
          tell us what you&apos;re looking for
        </Link>{" "}
        and we&apos;ll search for you.
      </p>
    </div>
  );
}

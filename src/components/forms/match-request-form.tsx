"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { AREAS, whatsappLink } from "@/lib/constants";
import { WhatsAppIcon } from "@/components/brand/contact-icons";
import { cn } from "@/lib/utils";

/**
 * "Can't find what you're looking for?" — the brief, in a form.
 *
 * Roughly a seventh of the book is online at any time and the rest moves by
 * word of mouth, so the visitor who finds nothing on the grid is not a lost
 * visitor: they are the one worth asking. Budget, area, bedrooms, a move-in
 * date and how long they want it are the five answers needed to search the
 * off-site stock for them, and they are the five fields here.
 *
 * It writes to the same `leads` table as the enquiry form — one inbox, one
 * Telegram alert — with the answers composed into the message, so nothing
 * about the database had to change for it.
 */

const BUDGETS = {
  rent: [
    "Under ฿25,000 / month",
    "฿25,000 – ฿40,000 / month",
    "฿40,000 – ฿60,000 / month",
    "฿60,000 – ฿100,000 / month",
    "฿100,000 – ฿200,000 / month",
    "฿200,000+ / month",
  ],
  buy: [
    "Under ฿5 million",
    "฿5 – 10 million",
    "฿10 – 20 million",
    "฿20 – 40 million",
    "฿40 – 80 million",
    "฿80 million +",
  ],
} as const;

/**
 * A year is the standard contract and the first thing we can answer, so it
 * leads. The shorter windows are kept because they do come up — and because a
 * visitor who wants three months would otherwise write it in the notes and
 * wait for a reply that says no.
 */
const TERMS = [
  "1 year",
  "2 years or more",
  "6 – 11 months",
  "1 – 5 months",
  "Under a month (holiday stay)",
  "Not sure yet",
] as const;

const BEDROOMS = ["1", "2", "3", "4", "5+"] as const;

/**
 * Who is coming, or what the place is for — the same question the enquiry
 * panel on a listing page asks, in the same words, so a brief and an enquiry
 * read alike in the inbox and on the match board.
 *
 * It is the one answer that changes which listings we would even send. A
 * couple and a family of five do not want the same three-bedroom, and a
 * buyer who will live in the house cares about things an investor does not.
 */
const PURPOSE = {
  rent: {
    label: "Who is coming?",
    options: ["Couple", "Family with kids", "Bringing a pet"],
  },
  buy: {
    label: "What is it for?",
    options: ["Live in it", "Investment", "Holiday home"],
  },
} as const;

type Intent = "rent" | "buy";

export function MatchRequestForm({ source = "request-page" }: { source?: string }) {
  const [intent, setIntent] = useState<Intent>("rent");
  const [areas, setAreas] = useState<string[]>([]);
  const [bedrooms, setBedrooms] = useState("");
  const [purpose, setPurpose] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [error, setError] = useState("");

  function toggleArea(slug: string) {
    setAreas((current) =>
      current.includes(slug)
        ? current.filter((s) => s !== slug)
        : [...current, slug],
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setError("");
    const form = event.currentTarget;
    const data = new FormData(form);

    const phone = String(data.get("phone") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    if (!phone && !email) {
      setStatus("error");
      setError("Please leave a WhatsApp number or an email so we can reply.");
      return;
    }

    try {
      const res = await fetch("/api/match-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intent,
          areas,
          bedrooms,
          purpose,
          name: data.get("name"),
          email,
          phone,
          budget: data.get("budget"),
          term: intent === "rent" ? data.get("term") : "",
          move_in: data.get("move_in"),
          notes: data.get("notes"),
          source,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Something went wrong. Please try again.");
      }
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Please try again.");
    }
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center border border-paper/15 bg-charcoal p-10 text-center">
        <CheckCircle2 className="h-12 w-12 text-paper" />
        <h3 className="mt-4 font-display text-2xl font-semibold text-paper">
          We&apos;re on it
        </h3>
        <p className="mt-2 max-w-md text-sm text-paper/65">
          Thank you — your brief has reached us. We&apos;ll go through what&apos;s
          available, including homes that never make it onto the website, and
          come back to you with a shortlist. Usually within 24 hours.
        </p>
        <a
          href={whatsappLink(
            "Hi Islander Home, I've just sent my property brief through the website.",
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-2 bg-[#25D366] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white"
        >
          <WhatsAppIcon className="h-4 w-4" /> Message us on WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-7">
      {/* Rent or buy, first: it decides what the budget figures mean. */}
      <Group label="I'm looking to">
        <div className="flex gap-3">
          {(["rent", "buy"] as const).map((value) => (
            <Chip
              key={value}
              active={intent === value}
              onClick={() => {
                setIntent(value);
                setPurpose("");
              }}
            >
              {value === "rent" ? "Rent" : "Buy"}
            </Chip>
          ))}
        </div>
      </Group>

      <Group label="Budget" required>
        <select
          // Remounted when rent/buy flips, so a monthly figure can't survive
          // into a purchase budget.
          key={intent}
          name="budget"
          required
          defaultValue=""
          className="h-12 w-full border border-sand bg-ink px-4 text-sm text-paper outline-none focus:border-gold"
        >
          <option value="" disabled className="bg-ink">
            Select a range…
          </option>
          {BUDGETS[intent].map((band) => (
            <option key={band} value={band} className="bg-ink">
              {band}
            </option>
          ))}
        </select>
      </Group>

      <Group
        label="Area"
        hint="Pick as many as you like — leave blank for anywhere in Phuket"
      >
        <div className="flex flex-wrap gap-2.5">
          {AREAS.map((area) => (
            <Chip
              key={area.slug}
              active={areas.includes(area.slug)}
              onClick={() => toggleArea(area.slug)}
            >
              {area.name}
            </Chip>
          ))}
        </div>
      </Group>

      <Group label="Bedrooms">
        <div className="flex flex-wrap gap-2.5">
          {BEDROOMS.map((n) => (
            <Chip
              key={n}
              active={bedrooms === n}
              onClick={() => setBedrooms(bedrooms === n ? "" : n)}
            >
              {n}
            </Chip>
          ))}
        </div>
      </Group>

      <Group label={PURPOSE[intent].label}>
        <div className="flex flex-wrap gap-2.5">
          {PURPOSE[intent].options.map((option) => (
            <Chip
              key={option}
              active={purpose === option}
              onClick={() => setPurpose(purpose === option ? "" : option)}
            >
              {option}
            </Chip>
          ))}
        </div>
      </Group>

      <div className="grid gap-7 sm:grid-cols-2">
        <Group label="Move-in date">
          <input
            type="date"
            name="move_in"
            className="h-12 w-full border border-sand bg-ink px-4 text-sm text-paper outline-none focus:border-gold"
          />
        </Group>
        {intent === "rent" && (
          <Group label="How long for">
            <select
              name="term"
              defaultValue={TERMS[0]}
              className="h-12 w-full border border-sand bg-ink px-4 text-sm text-paper outline-none focus:border-gold"
            >
              {TERMS.map((term) => (
                <option key={term} value={term} className="bg-ink">
                  {term}
                </option>
              ))}
            </select>
          </Group>
        )}
      </div>

      <Group label="Anything else">
        <textarea
          name="notes"
          rows={3}
          placeholder="Pool, pets, furnished, a school nearby, a view you have in mind…"
          className="w-full border border-sand bg-ink px-4 py-3 text-sm text-paper outline-none placeholder:text-paper/30 focus:border-gold"
        />
      </Group>

      <div className="border-t border-paper/10 pt-7">
        <Group label="Your name" required>
          <input
            name="name"
            required
            placeholder="Your name"
            className="h-12 w-full border border-sand bg-ink px-4 text-sm text-paper outline-none placeholder:text-paper/30 focus:border-gold"
          />
        </Group>
        {/* A WhatsApp number on its own is enough. Most of this market
            answers on WhatsApp and never opens the email they gave us, and
            an email field marked * was turning those people away at the last
            step of the form. */}
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Group label="Phone / WhatsApp">
            <input
              name="phone"
              inputMode="tel"
              placeholder="+66 …"
              className="h-12 w-full border border-sand bg-ink px-4 text-sm text-paper outline-none placeholder:text-paper/30 focus:border-gold"
            />
          </Group>
          <Group label="Email">
            <input
              name="email"
              type="email"
              placeholder="you@email.com"
              className="h-12 w-full border border-sand bg-ink px-4 text-sm text-paper outline-none placeholder:text-paper/30 focus:border-gold"
            />
          </Group>
        </div>
        <p className="mt-3 text-xs text-paper/45">
          Either one is enough — WhatsApp gets you the fastest answer.
        </p>
      </div>

      {status === "error" && <p className="text-sm text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={status === "loading"}
        className="inline-flex h-14 items-center justify-center gap-2 bg-paper px-8 text-xs font-semibold uppercase tracking-[0.18em] text-ink transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {status === "loading" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        {status === "loading" ? "Sending…" : "Find me a home"}
      </button>
      <p className="text-center text-xs text-paper/45">
        We&apos;ll only use this to send you matching properties.
      </p>
    </form>
  );
}

function Group({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-xs font-medium uppercase tracking-[0.14em] text-paper/60">
        {label}
        {required && <span className="text-paper"> *</span>}
        {hint && (
          <span className="ml-2 normal-case tracking-normal text-paper/35">
            {hint}
          </span>
        )}
      </span>
      {children}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors",
        active
          ? "border-paper bg-paper text-ink"
          : "border-paper/25 text-paper/75 hover:border-paper/60 hover:text-paper",
      )}
    >
      {children}
    </button>
  );
}

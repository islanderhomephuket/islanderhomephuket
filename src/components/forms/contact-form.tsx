"use client";

import { useState } from "react";
import { Loader2, CheckCircle2, Send } from "lucide-react";
import { CONTACT, whatsappLink } from "@/lib/constants";
import { enquiryMessage, type EnquiryListing } from "@/lib/enquiry";
import { WhatsAppIcon, LineIcon } from "@/components/brand/contact-icons";
import { trackEvent } from "@/lib/track";
import { cn } from "@/lib/utils";

/**
 * The enquiry panel: a few questions, then a way to send them.
 *
 * Everything here comes from reading the first 42 leads.
 *
 * The message box used to open with a finished sentence — "I'm interested in
 * X. Please send me more details." — and 25 of the 42 sent exactly that and
 * nothing else. The WhatsApp button had the same fault from the other side:
 * it opened a chat already carrying a polite paragraph that told us only what
 * the click had told us. Both are gone. The questions come first and the
 * buttons come after them, so whichever way the visitor leaves, they leave
 * with their answers attached.
 *
 * A buyer and a renter are not asked the same things. A renter is asked when,
 * how long and who is coming; a buyer is asked what the house is for, how it
 * is being paid for, where they are, which ownership they want and what they
 * have to spend. Asking a buyer how long they want it — which this form did
 * for a day — reads as though nobody checked which page they were on.
 */

type Row = { id: string; question: string; options: readonly string[] };

const RENT_ROWS: Row[] = [
  {
    id: "Move in",
    question: "When do you want it?",
    options: ["This month", "Next month", "In 2-3 months", "Flexible"],
  },
  {
    id: "Term",
    question: "How long?",
    options: ["1 year or more", "6-11 months", "1-5 months"],
  },
  {
    id: "Who",
    question: "Who is coming?",
    options: ["1-2 adults", "Family with kids", "Bringing a pet"],
  },
];

const SALE_ROWS: Row[] = [
  {
    id: "Buying to",
    question: "What is it for?",
    options: ["Live in it", "Investment", "Holiday home"],
  },
  {
    id: "Paying",
    question: "How are you paying?",
    options: ["Cash", "Mortgage", "Not decided"],
  },
  {
    id: "Based",
    question: "Where are you now?",
    options: ["In Phuket", "Elsewhere in Thailand", "Overseas"],
  },
  {
    id: "Ownership",
    question: "Ownership you want",
    options: ["Freehold", "Leasehold", "Not sure"],
  },
  {
    id: "Budget",
    question: "Your budget",
    options: ["Under 5M", "5-10M", "10-20M", "20-40M", "40M+"],
  },
];

/** The one rental answer that needs saying out loud what our stock really is. */
const SHORT_STAY = "1-5 months";

/** What the form promises. Keep it true or take it down. */
const REPLY_PROMISE = "Thanya replies within 24 hours.";

function Chip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "rounded-full px-3.5 py-2 text-xs transition-colors",
        selected
          ? "bg-paper text-ink"
          : "border border-sand text-paper/75 hover:border-paper/40 hover:text-paper",
      )}
    >
      {label}
    </button>
  );
}

export function ContactForm({
  propertyId,
  propertyTitle,
  propertyReference,
  source = "contact-page",
  compact = false,
  defaultMessage,
  sale = false,
  listing,
}: {
  propertyId?: string;
  propertyTitle?: string;
  propertyReference?: string;
  source?: string;
  compact?: boolean;
  /**
   * Opening text for the message box, when the page knows more than a title —
   * a saved shortlist hands in the whole list so nobody has to retype it.
   * A single property does NOT use this: its reference is already stored.
   */
  defaultMessage?: string;
  /** A property for sale asks a buyer's questions, not a renter's. */
  sale?: boolean;
  /** Present on a listing: renders WhatsApp and LINE, carrying the answers. */
  listing?: EnquiryListing;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [error, setError] = useState("");
  const [useEmail, setUseEmail] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [nudge, setNudge] = useState(false);

  /** The quick questions belong on a listing, not on the general contact page. */
  const rows = propertyTitle || defaultMessage ? (sale ? SALE_ROWS : RENT_ROWS) : [];
  const answered = rows.filter((r) => answers[r.id]);
  const answerLine = answered.map((r) => `${r.id}: ${answers[r.id]}`).join(" · ");

  function pick(id: string, value: string) {
    // Tapping the chosen one again clears it: nothing here is required, and a
    // wrong answer left in is worse than no answer at all.
    setAnswers((a) => ({ ...a, [id]: a[id] === value ? "" : value }));
    setNudge(false);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;

    const phone = (data.phone ?? "").trim();
    const email = (data.email ?? "").trim();
    if (phone.replace(/\D/g, "").length < 6 && !email) {
      setStatus("error");
      setError("Please add a WhatsApp number, or an email, so we can reply to you.");
      return;
    }

    setStatus("loading");
    setError("");

    const message = [answerLine, (data.message ?? "").trim()]
      .filter(Boolean)
      .join("\n");

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          phone: phone || null,
          email,
          message,
          property_id: propertyId ?? null,
          property_title: propertyTitle ?? null,
          source,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Something went wrong. Please try again.");
      }
      setStatus("success");
      if (source === "property-detail") trackEvent("enquiry_submit");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Please try again.");
    }
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center border border-gold/40 bg-charcoal p-10 text-center">
        <CheckCircle2 className="h-12 w-12 text-gold-dark" />
        <h3 className="mt-4 font-display text-2xl font-semibold text-paper">
          {propertyReference ? `Enquiry sent — ${propertyReference}` : "Enquiry sent"}
        </h3>
        <p className="mt-2 max-w-sm text-sm text-paper/65">
          It is with Thanya now, and she answers personally — within 24 hours.
          If you would rather not wait, message her on WhatsApp.
        </p>
        <a
          href={whatsappLink(
            propertyReference
              ? `Hello, I have just sent an enquiry about ${propertyReference}.`
              : undefined,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-2 bg-[#25D366] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white"
        >
          <WhatsAppIcon className="h-4 w-4" /> Chat on WhatsApp
        </a>
      </div>
    );
  }

  const waHref = listing
    ? whatsappLink(
        enquiryMessage(listing, "general", "enquiry panel", answerLine || undefined),
      )
    : whatsappLink();

  return (
    <div className="flex flex-col gap-5">
      {rows.length > 0 && (
        <div className="flex flex-col gap-5">
          {/*
            Only where nothing else has already said it. On a listing the
            panel's own subtitle invites the visitor to answer, and the two
            lines sat one above the other saying the same thing.
          */}
          {!listing && (
            <p className="text-sm leading-relaxed text-paper/65">
              Answer these and the first reply can be the useful one.
            </p>
          )}
          {rows.map((row) => (
            <div key={row.id}>
              <p className="mb-2 text-xs font-medium uppercase tracking-[0.14em] text-paper/60">
                {row.question}
              </p>
              <div className="flex flex-wrap gap-2">
                {row.options.map((o) => (
                  <Chip
                    key={o}
                    label={o}
                    selected={answers[row.id] === o}
                    onClick={() => pick(row.id, o)}
                  />
                ))}
              </div>
              {/*
                Nearly everything on the book is let by the year. Saying so to
                the one visitor it concerns is kinder than the silence that
                follows a short-stay enquiry we cannot fill, and it keeps the
                24-hour promise honest for everyone else.
              */}
              {!sale && row.id === "Term" && answers.Term === SHORT_STAY && (
                <p className="mt-2.5 text-xs leading-relaxed text-paper/55">
                  Most of our homes are let on a one-year lease. For a short
                  stay we write back only when something is genuinely free, so
                  no reply means we have nothing for those dates.
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {listing && (
        <div>
          <div data-cta="listing" className="grid grid-cols-2 gap-3">
            {answered.length > 0 ? (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 bg-[#25D366] text-xs font-semibold uppercase tracking-[0.14em] text-white"
              >
                <WhatsAppIcon className="h-4 w-4" /> WhatsApp
              </a>
            ) : (
              // Deliberately inert until something has been answered: an empty
              // chat is the thing this panel was rebuilt to stop sending.
              <button
                type="button"
                onClick={() => setNudge(true)}
                className="inline-flex h-12 items-center justify-center gap-2 bg-[#25D366]/40 text-xs font-semibold uppercase tracking-[0.14em] text-white/70"
              >
                <WhatsAppIcon className="h-4 w-4" /> WhatsApp
              </button>
            )}
            <a
              href={CONTACT.line}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 bg-[#06C755] text-xs font-semibold uppercase tracking-[0.14em] text-white"
            >
              <LineIcon className="h-4 w-4" /> LINE
            </a>
          </div>
          {nudge && answered.length === 0 && (
            <p className="mt-2 text-xs text-paper/70">
              Answer at least one question above first — it saves us both a
              round of messages.
            </p>
          )}
        </div>
      )}

      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-5 border-t border-sand pt-5"
      >
        {listing && (
          <p className="-mb-1 text-xs uppercase tracking-[0.14em] text-paper/45">
            Or leave your details
          </p>
        )}
        <Field label="Full name" name="name" required placeholder="Your name" />

        <div>
          <Field
            label="WhatsApp number"
            name="phone"
            type="tel"
            placeholder="+44 7700 900000"
          />
          <p className="mt-1.5 text-xs text-paper/50">
            The fastest way to reach us.{" "}
            {!useEmail && (
              <button
                type="button"
                onClick={() => setUseEmail(true)}
                className="text-paper/70 underline underline-offset-2 hover:text-paper"
              >
                No WhatsApp? Use email instead
              </button>
            )}
          </p>
        </div>

        {useEmail && (
          <Field
            label="Email"
            name="email"
            type="email"
            placeholder="you@email.com"
          />
        )}

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-paper/60">
            Anything else?{" "}
            <span className="normal-case tracking-normal text-paper/40">
              optional
            </span>
          </span>
          <textarea
            name="message"
            rows={compact ? 2 : 3}
            defaultValue={defaultMessage}
            placeholder="Dates, a question, anything we should know"
            className="border border-sand bg-ink px-4 py-3 text-sm text-paper outline-none placeholder:text-paper/30 focus:border-gold"
          />
        </label>

        {status === "error" && <p className="text-sm text-red-500">{error}</p>}

        <div>
          <button
            type="submit"
            disabled={status === "loading"}
            className="inline-flex h-13 w-full items-center justify-center gap-2 bg-gold px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-gold-light disabled:opacity-60"
          >
            {status === "loading" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {status === "loading" ? "Sending…" : "Send Enquiry"}
          </button>
          <p className="mt-2.5 text-center text-xs text-paper/55">
            {REPLY_PROMISE}
          </p>
        </div>

        <p className="text-center text-xs text-paper/45">
          By submitting you agree to be contacted by Islander Home Phuket.
        </p>
      </form>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium uppercase tracking-[0.14em] text-paper/60">
        {label}
        {required && <span className="text-gold-dark"> *</span>}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="h-12 border border-sand bg-ink px-4 text-sm text-paper outline-none placeholder:text-paper/30 focus:border-gold"
      />
    </label>
  );
}

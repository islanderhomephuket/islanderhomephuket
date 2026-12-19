"use client";

import { useState } from "react";
import { Loader2, CheckCircle2, Send } from "lucide-react";
import { whatsappLink } from "@/lib/constants";
import { WhatsAppIcon } from "@/components/brand/contact-icons";
import { trackEvent } from "@/lib/track";
import { cn } from "@/lib/utils";

/**
 * The enquiry form, on a property page and on /contact.
 *
 * Three things were learned from the first 42 leads and are built in here.
 *
 * The message box used to open with a finished sentence — "I'm interested in
 * X. Please send me more details." — and 25 of the 42 sent exactly that and
 * nothing else. A complete sentence reads as "already written for you", so
 * the visitor pressed send and we learned nothing: not when they wanted it,
 * not for how long, not how many of them there were. Every one of those had
 * to be asked back, and the asking back is where a renter goes elsewhere.
 * The sentence is gone. In its place are three questions that are answered
 * by tapping, because on a phone every question that needs typing is a
 * question that gets skipped.
 *
 * Contact details were three fields — name, phone, email — and people filled
 * all three out of habit. It asks for one way to reply now: WhatsApp, which
 * is the channel that is actually watched, and 35 of the 42 left a number
 * for it anyway. Email is still there, one tap away, so that nobody who
 * doesn't use WhatsApp is shut out.
 *
 * And the thank-you screen said an advisor would be in touch "shortly":
 * four visitors sent the same enquiry again, 72 seconds to 3 hours later.
 * Not a double click — they could not tell whether it had gone through.
 */

const WHEN = ["This month", "Next month", "In 2-3 months", "Flexible"];
const TERM = ["1 year or more", "6-11 months", "1-5 months", "I want to buy"];
/** The one answer that needs saying out loud what our stock actually is. */
const SHORT_TERM = TERM[2];
const WHO = ["1-2 adults", "Family with kids", "Bringing a pet"];

/** What the form promises under the button. Keep it true or take it down. */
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

function ChipRow({
  question,
  options,
  value,
  onChange,
}: {
  question: string;
  options: readonly string[];
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase tracking-[0.14em] text-paper/60">
        {question}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <Chip
            key={o}
            label={o}
            selected={value === o}
            // Tapping the chosen one again clears it: nothing here is required,
            // and a wrong answer left in is worse than no answer.
            onClick={() => onChange(value === o ? "" : o)}
          />
        ))}
      </div>
    </div>
  );
}

export function ContactForm({
  propertyId,
  propertyTitle,
  propertyReference,
  source = "contact-page",
  compact = false,
  defaultMessage,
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
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [error, setError] = useState("");
  const [useEmail, setUseEmail] = useState(false);
  const [when, setWhen] = useState("");
  const [term, setTerm] = useState("");
  const [who, setWho] = useState("");

  /** The quick questions belong on a listing, not on the general contact page. */
  const askDetails = Boolean(propertyTitle || defaultMessage);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;

    const phone = (data.phone ?? "").trim();
    const email = (data.email ?? "").trim();
    if (phone.replace(/\D/g, "").length < 6 && !email) {
      setStatus("error");
      setError(
        "Please add a WhatsApp number, or an email, so we can reply to you.",
      );
      return;
    }

    setStatus("loading");
    setError("");

    const answers = [
      when && `Move in: ${when}`,
      term && `Term: ${term}`,
      who && `Who: ${who}`,
    ].filter(Boolean);
    const message = [answers.join(" · "), (data.message ?? "").trim()]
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

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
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

      {askDetails && (
        <>
          <ChipRow
            question="When do you want it?"
            options={WHEN}
            value={when}
            onChange={setWhen}
          />
          <div>
            <ChipRow
              question="How long?"
              options={TERM}
              value={term}
              onChange={setTerm}
            />
            {/*
              Nearly everything on the book is let by the year. Saying so here,
              to the one visitor it concerns, is kinder than the silence that
              follows a short-stay enquiry we cannot fill — and it keeps the
              24-hour promise honest for everyone else.
            */}
            {term === SHORT_TERM && (
              <p className="mt-2.5 text-xs leading-relaxed text-paper/55">
                Most of our homes are let on a one-year lease. For a short stay
                we write back only when something is genuinely free, so no
                reply means we have nothing for those dates.
              </p>
            )}
          </div>
          <ChipRow
            question="Who is coming?"
            options={WHO}
            value={who}
            onChange={setWho}
          />
        </>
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

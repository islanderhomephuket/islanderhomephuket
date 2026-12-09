/**
 * "Only 1 year lease" — read off the listing and put where it is seen first.
 *
 * Most of the enquiries that cost us time are from people who want one month
 * on a house that is let by the year. They never read it: the line that says
 * so sits in a "Rental terms" list under four paragraphs of copy, and the
 * card they came from showed a monthly price and nothing else. So the
 * shortest term the owner will take is parsed here, once, on the server, and
 * travels with the listing the way `amenities` and `available_from` do — onto
 * the card, beside the price, and picked out inside the description.
 *
 * There is no column for it. The owner's own wording is the whole record, and
 * it is written a dozen ways ("on 1 year", "(6 months)", "Minimum 3 months",
 * "per night", "short stays on request"), so this reads every term it can
 * find and keeps the shortest. Anything it cannot read stays absent — no
 * badge beats the wrong badge.
 */

export type RentalTermId = "daily" | "short" | "months" | "year";

export interface RentalTerm {
  id: RentalTermId;
  /** How it reads on a card: "1 year lease only", "6 months minimum". */
  label: string;
  /** The shortest let in months; 0 for nightly, null when only "short term". */
  months: number | null;
  /**
   * True when the owner wrote no term at all. A Phuket listing with nothing
   * said about length is a yearly let — that is the house rule — so it is
   * badged as one, but the word "only" is left off: the owner never shut
   * that door, and it is not ours to shut on their behalf.
   */
  assumed?: boolean;
}

const WORD_NUMBERS: Record<string, number> = {
  one: 1,
  single: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
};

const NUM = String.raw`\d+|${Object.keys(WORD_NUMBERS).join("|")}`;

function toNumber(raw: string | undefined): number | null {
  if (!raw) return null;
  const n = Number(raw);
  if (Number.isFinite(n)) return n;
  return WORD_NUMBERS[raw.toLowerCase()] ?? null;
}

/**
 * Lines about money that is not rent. "2 months deposit + 1 month advance"
 * sits on nearly every rental and would otherwise read as a one-month let.
 */
const NOT_A_TERM =
  /\b(deposit|advance|electric\w*|water|per unit|cleaning|housekeep\w*|wi-?fi|internet|fine|utilit\w*|maid|pool service|garden\w*|key money)\b/i;

/** "Only 1 year lease", "1 year contract only", "long term only". */
const ONLY_YEAR =
  /\b(?:only\s+(?:1|one)\s*[-\s]?year|(?:1|one|12)\s*[-\s]?(?:year|month)s?\s*(?:lease|contract)\s+only|long[\s-]?term\s+only)\b/i;

/**
 * "short term", "short stays" — in any form, including "on request". An
 * owner who will discuss a short let should not be behind a badge that turns
 * those enquiries away. "short walk", "short drive" are not matched.
 */
const SHORT_TERM =
  /\bshort[\s-]?(?:term|stay)s?\b|\bshort\s*(?:,|and|or|\/|&)\s*long[\s-]?(?:term|stay)s?\b|\blong\s*(?:,|and|or|\/|&)\s*short[\s-]?(?:term|stay)s?\b/i;
const NO_SHORT_TERM =
  /\b(?:no|not|never|without)\s+(?:any\s+)?short[\s-]?(?:term|stay)s?\b|\bshort[\s-]?(?:term|stay)s?[^.\n]{0,24}\b(?:not (?:available|accepted|possible)|unavailable)\b/i;
/** Where the short let is the whole offer, "short term" settles it alone. */
const SHORT_ONLY = /\bshort[\s-]?(?:term|stay)s?\b[^.\n]{0,20}\bonly\b/i;

const NIGHTLY = /\b(?:per night|per day|nightly|daily|a night)\b/i;

/** "minimum 3 months", "3 months minimum", "minimum of six months". */
const EXPLICIT_MIN = new RegExp(
  String.raw`\bminimum\s+(?:of\s+)?(?:stay\s+)?(${NUM})\s*[-\s]?(months?|years?)\b` +
    String.raw`|\b(${NUM})\s*[-\s]?(months?|years?)\s+minimum\b`,
  "gi",
);
/** "up to six months", "under 6 months" — a ceiling, never a floor. */
const CAP = new RegExp(
  String.raw`\b(?:up to|under|less than|maximum|max\.?|no more than|not more than)\s+(?:${NUM})\s*[-\s]?(?:months?|years?|nights?|weeks?)\b`,
  "gi",
);
/** "3 to 6 months", "1-2 months", "six to twelve-month". */
const MONTH_RANGE = new RegExp(
  String.raw`\b(${NUM})\s*(?:to|-|–|or)\s*(?:${NUM})\s*[-\s]?months?\b`,
  "gi",
);
const MONTHS = new RegExp(String.raw`\b(${NUM})\s*[-\s]?months?\b`, "gi");
const YEARS = new RegExp(String.raw`\b(${NUM})\s*[-\s]?years?\b`, "gi");
/** "yearly contract", "annual lease" — a year with the number left out. */
const BARE_YEAR = /\b(?:yearly|annual(?:ly)?|per annum)\b/i;
const NO_BARE_YEAR = /\bno\s+(?:yearly|annual)\b/i;
/** "7 nights", "minimum 7 nights" — a stay, not a let. */
const NIGHTS = new RegExp(String.raw`\b(${NUM})\s*[-\s]?nights?\b`, "gi");

/**
 * The "Rental terms" block, its heading included, when the copy has one. The
 * house rules above it talk about nights, cleaning and extra guests, and
 * every one of those numbers would read as a term. Without such a heading
 * the whole description is all there is to go on.
 */
function termsBlock(description: string): string {
  const terms = description
    .split(/\n\s*\n/)
    .filter((b) =>
      /^\s*#*\s*(?:rental|rent|lease|price|pricing|rate)[^\n:]*:/i.test(b),
    );
  return terms.length ? terms.join("\n") : description;
}

/**
 * The same thing in a sentence, for the enquiry panel — the last line read
 * before the WhatsApp button is tapped, and the reason most of the enquiries
 * that waste a morning never get written.
 */
export function rentalTermSentence(term: RentalTerm): string {
  switch (term.id) {
    case "daily":
      return "Nightly and short stays accepted.";
    case "short":
      return "Short-term stays accepted — tell us your dates.";
    case "months":
      return `Minimum stay ${term.months} months — no shorter lets on this one.`;
    default:
      // Assumed, so it is phrased as what we expect rather than as the
      // owner's refusal — they never said the word.
      if (term.assumed)
        return "Long term — this one is let on a 1 year lease.";
      return term.months && term.months > 12
        ? "Long lease only — the owner does not let this short term."
        : "Long term only — the owner lets this on a 1 year lease, not by the month.";
  }
}

/** A heading that opens a list of terms: "Rental terms:", "Price:". */
export const TERMS_HEADING = /^(?:rental|rent|lease|price|pricing|rate)/i;

/**
 * Does this line of a terms list state a term, rather than a deposit, a
 * utility or a bare monthly rate? Used to pick the line out of the
 * description on the listing page — the same lines this file reads, lit up
 * where the visitor is already looking.
 */
export function statesRentalTerm(line: string): boolean {
  if (NOT_A_TERM.test(line)) return false;
  if (ONLY_YEAR.test(line) || SHORT_TERM.test(line)) return true;
  if (NIGHTLY.test(line)) return true;
  if (BARE_YEAR.test(line) && !NO_BARE_YEAR.test(line)) return true;
  const bare = line.replace(CAP, " ");
  return (
    new RegExp(MONTHS.source, "i").test(bare) ||
    new RegExp(YEARS.source, "i").test(bare) ||
    new RegExp(NIGHTS.source, "i").test(bare)
  );
}

function labelFor(months: number | null): RentalTerm {
  if (months === null)
    return { id: "short", label: "Short term OK", months: null };
  if (months <= 0) return { id: "daily", label: "Daily stays OK", months: 0 };
  if (months < 3) return { id: "short", label: "Short term OK", months };
  if (months < 12)
    return { id: "months", label: `${months} months minimum`, months };
  if (months === 12)
    return { id: "year", label: "1 year lease only", months };
  return { id: "year", label: "Long lease only", months };
}

/**
 * The shortest let the owner will take, or null when the copy does not say.
 *
 * Phrases are read off the whole description — "only 1 year lease" and
 * "short stays on request" mean the same wherever they appear — while the
 * numbers are read only inside the terms block, where a figure is a term and
 * not a cleaning fee. `rent_period` is the last resort.
 */
export function parseRentalTerm(p: {
  description?: string | null;
  rent_period?: string | null;
  listing_type?: string | null;
}): RentalTerm | null {
  if (p.listing_type === "sale") return null;

  const whole = p.description ?? "";
  const text = termsBlock(whole);

  const shortTerm = SHORT_TERM.test(whole) && !NO_SHORT_TERM.test(whole);
  // "Short-term only" is the owner's whole offer: no need to weigh it against
  // the "up to six months" that usually follows it.
  if (SHORT_ONLY.test(whole) && !NO_SHORT_TERM.test(whole))
    return labelFor(null);

  const terms: number[] = [];
  const explicit: number[] = [];
  let nightly = false;

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;

    // A heading carries terms of its own ("Rental terms (per night):") but
    // never a deposit, so nightly is read before the deposit filter.
    if (NIGHTLY.test(line)) nightly = true;
    if (NOT_A_TERM.test(line)) continue;

    for (const m of line.matchAll(EXPLICIT_MIN)) {
      const n = toNumber(m[1] ?? m[3]);
      const unit = (m[2] ?? m[4] ?? "").toLowerCase();
      if (n !== null) explicit.push(unit.startsWith("year") ? n * 12 : n);
    }

    // A ceiling ("up to six months") and a range's high end are struck out,
    // so neither is counted as a term offered on its own.
    let rest = line.replace(CAP, " ");
    for (const m of [...rest.matchAll(MONTH_RANGE)]) {
      const low = toNumber(m[1]);
      if (low !== null) terms.push(low);
      rest = rest.replace(m[0], " ");
    }
    for (const m of rest.matchAll(MONTHS)) {
      const n = toNumber(m[1]);
      if (n !== null) terms.push(n);
    }
    for (const m of rest.matchAll(YEARS)) {
      const n = toNumber(m[1]);
      if (n !== null) terms.push(n * 12);
    }
    for (const m of rest.matchAll(NIGHTS)) {
      const n = toNumber(m[1]);
      // A month written as nights is still a month.
      if (n !== null) terms.push(n >= 28 ? Math.round(n / 30) : 0);
    }
    if (BARE_YEAR.test(rest) && !NO_BARE_YEAR.test(rest)) terms.push(12);
  }

  if (nightly) terms.push(0);

  // An owner who states a minimum has answered the question, whatever else
  // the copy lists — except a nightly rate, which is shorter than any of it.
  if (explicit.length) return labelFor(Math.min(...explicit, ...(nightly ? [0] : [])));

  // "Short term" caps the answer at a short let: it is the owner saying they
  // will take one, and it outranks the long-lease price above it.
  if (shortTerm) terms.push(2);

  if (terms.length) return labelFor(Math.min(...terms));
  if (ONLY_YEAR.test(whole)) return labelFor(12);

  if (p.rent_period === "day") return labelFor(0);

  // Nothing said about length. In Phuket that is a yearly let — it is what
  // the owner means when they quote a monthly figure and stop there — so the
  // listing is badged "1 year lease", without the "only" that belongs to the
  // owners who wrote it themselves.
  return { ...labelFor(12), label: "1 year lease", assumed: true };
}

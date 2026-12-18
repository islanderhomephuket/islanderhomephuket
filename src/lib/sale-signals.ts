/**
 * What a sale listing says about itself, read off its own description.
 *
 * The homepage's sale tabs need four things the database has no column for:
 * whether the price has come down, whether a tenant is already in the unit,
 * what that tenant pays, and whether the place is new. All four are in the
 * copy we wrote from the owner's post, so they are parsed here once and
 * attached in `withCover()`, exactly the way `available_from` and
 * `rental_term` already are.
 *
 * Nothing here guesses. A reduced price needs the old figure written down; a
 * yield needs both a rent figure and a sane asking price. If the listing does
 * not say it, the signal is absent and the card shows nothing — an invented
 * yield on an investment card is worse than no tab at all.
 */

import type { Property } from "./types";

export interface SaleSignals {
  /** The previous asking price, when the listing states it. */
  priceReducedFrom?: number;
  /** A tenant is in place. */
  tenanted?: boolean;
  /** When the tenancy ends, if stated. ISO date; a past one clears `tenanted`. */
  tenantedUntil?: string;
  /** New build, not a resale. */
  brandNew?: boolean;
  seaView?: boolean;
  /** Monthly rent the listing states the unit earns, in THB. */
  monthlyIncome?: number;
  /** monthlyIncome × 12 ÷ asking price, as a percentage. Only when both are sound. */
  grossYield?: number;
  /**
   * How the place can be owned, in the words the listing uses, ready to print.
   * A villa whose copy reads "Leasehold land, freehold building" gets both,
   * the way the owner wrote it. Empty where the copy does not say — see
   * `parseTenure`.
   */
  tenure?: string[];
  /** Sold before it is finished. */
  offPlan?: boolean;
}

/**
 * Ownership, and only where the listing states it.
 *
 * This is the one thing on a sale card that is a legal fact about someone
 * else's property, so nothing here is inferred. We do not read freehold out
 * of "Chanote", or leasehold out of a villa being sold to a foreigner, even
 * though either guess would be right most of the time: a card that tells a
 * buyer the wrong tenure costs them a lawyer to find out. Roughly a fifth of
 * the sale listings say, and those are the ones that get a badge.
 *
 * Thai and foreign freehold are kept apart on purpose. They are not the same
 * offer — a foreign buyer reading a bare "FREEHOLD" on a villa that is Thai
 * freehold only has been told the opposite of what is true for them — and
 * where our copy makes the distinction the badge keeps it.
 *
 * Both halves can be true at once and often are: new condo projects sell
 * foreign-quota units freehold and the rest leasehold, and a villa is
 * regularly a freehold building on leased land.
 */
function parseTenure(text: string): string[] {
  const out: string[] = [];
  // "no freehold available", "not freehold" — rare, but the badge is the
  // exact opposite of the sentence, so it is worth the guard.
  const freehold = /(?<!no )(?<!not )freehold/.test(text);
  if (freehold) {
    const foreign = /foreign(?:er)?[- ]?(?:quota\s*)?freehold|freehold (?:in )?foreign (?:quota|name)/.test(text);
    const thai = /thai[- ]freehold|freehold (?:in )?thai (?:name|quota)/.test(text);
    // Both named ("Thai freehold for locals, foreign quota available") is
    // just freehold: the card has no room to explain who gets which.
    if (foreign && !thai) out.push("Foreign Freehold");
    else if (thai && !foreign) out.push("Thai Freehold");
    else out.push("Freehold");
  }
  if (/leasehold|30[-\s]?years? lease|30\s*\+\s*30/.test(text)) out.push("Leasehold");
  return out;
}

/**
 * Still being built.
 *
 * Deliberately narrow. "Under construction" catches a finished hotel with
 * thirty-eight more keys going up next door, and "handover" catches a
 * completed villa whose seller is fixing the snagging — both are listings a
 * buyer can move into, and an OFF-PLAN badge on either is a lie about when
 * they get the keys. So: the words off-plan, or a completion date, or a
 * sentence about buying before completion.
 */
const OFF_PLAN =
  /off[- ]?plan\b|\bconstruction (?:from|starts?|begins?|due|to start)|(?:due for|before|on) completion\b|completion\s*:?\s*(?:in\s+)?(?:q[1-4]\b|\d{4}|january|february|march|april|may|june|july|august|september|october|november|december)|completing (?:in|q[1-4])/;

const MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

/** "20,900,000", "12.9 million", "13.5m", "500,000" → a number of baht. */
function toBaht(digits: string, unit?: string): number | null {
  const n = parseFloat(digits.replace(/,/g, ""));
  if (!Number.isFinite(n)) return null;
  if (unit && /^(m|million|mb)$/.test(unit)) return Math.round(n * 1e6);
  // A bare "reduced from 7.99" in a line about millions.
  if (!unit && n > 0 && n < 1000) return Math.round(n * 1e6);
  return Math.round(n);
}

const NUM = String.raw`([0-9][0-9,]*(?:\.[0-9]+)?)\s*(m\b|mb\b|million)?`;

/** The old asking price, when the copy states or implies one. */
function parsePriceReduced(text: string, price: number | null): number | undefined {
  if (!price || price <= 0) return undefined;

  // "reduced from 20,900,000", "down from 6.99 million", "was 2,290,000",
  // "original contract price: 3,400,000"
  const from = new RegExp(
    String.raw`(?:reduced from|down from|originally|original (?:contract )?price(?:\s*:|\s+of|\s+was)?|was(?: priced at)?|previously)\s*(?:thb\s*)?${NUM}`,
  ).exec(text);
  if (from) {
    const old = toBaht(from[1], from[2]);
    if (old && old > price && old < price * 5) return old;
  }

  // "reduced from 7.99 to 7.29 million" — the unit sits on the second number.
  const fromTo = new RegExp(
    String.raw`reduced from\s*${NUM}\s*(?:thb\s*)?to\s*${NUM}`,
  ).exec(text);
  if (fromTo) {
    const unit = fromTo[2] ?? fromTo[4];
    const old = toBaht(fromTo[1], unit);
    if (old && old > price && old < price * 5) return old;
  }

  // "price reduced by 500,000 thb" — the old price is arithmetic, not a guess.
  const by = new RegExp(String.raw`reduced by\s*(?:thb\s*)?${NUM}`).exec(text);
  if (by) {
    const cut = toBaht(by[1], by[2]);
    if (cut && cut > 0 && cut < price) return price + cut;
  }

  return undefined;
}

/** When the tenancy ends, if the copy says. */
function parseTenantedUntil(text: string): string | undefined {
  const m = new RegExp(
    String.raw`(?:tenanted|rented|let|tenant(?:cy)?|lease)[^.\n]{0,40}?(?:until|to|through|till)\s+(?:the end of\s+)?(?:(\d{1,2})\s+)?(${MONTHS.join("|")})\s*(\d{4})?`,
  ).exec(text);
  if (!m) return undefined;
  const day = m[1] ? Number(m[1]) : null;
  const month = MONTHS.indexOf(m[2]);
  const now = new Date();
  // No year written means the next time that month comes round, which for a
  // tenancy is almost always this year or the one just gone.
  const year = m[3] ? Number(m[3]) : now.getUTCFullYear();
  // Without a day, the tenancy runs to the end of that month.
  const date = day
    ? new Date(Date.UTC(year, month, day))
    : new Date(Date.UTC(year, month + 1, 0));
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString().slice(0, 10);
}

/**
 * The monthly rent the listing states the unit earns, and whether twelve of
 * them is a fair year. A villa "sold with a tenant paying 90,000 a month net
 * for six months" earns that for six months, not twelve, and annualising it
 * prints a 14.6% return that nobody is getting.
 */
function parseMonthlyIncome(
  text: string,
): { amount: number; annualisable: boolean } | undefined {
  const m = new RegExp(
    // "Tenanted until November 2027 at 120,000 THB per month" is an income
    // sentence as much as "rental income of 25,000 a month" is.
    String.raw`(?:rent(?:s|ed|al)?(?:\s+income)?(?:\s+estimate)?|tenant(?:ed|s)?|income|let|yield(?:ing)?|returns?)[^.\n]{0,45}?([0-9][0-9,]*(?:\.[0-9]+)?)\s*(k\b)?\s*(?:thb|baht)?\s*(?:per|a|\/)\s*month`,
  ).exec(text);
  if (!m) return undefined;
  // What the unit earns, not what it might earn. "Rental estimate 45,000 to
  // 55,000 in high season" and "projected 8 to 12 percent" are the owner's
  // hopes; printing either as income on an investment card is the exact thing
  // the brief forbids. Read the whole sentence, not the matched fragment.
  const start = text.lastIndexOf("\n", m.index) + 1;
  const end = text.indexOf("\n", m.index);
  const sentence = text.slice(start, end === -1 ? undefined : end);
  if (
    /estimate|projected|potential|expected|forecast|up to|if rented|guaranteed|owner figures|varies|could\b|should\b/.test(
      sentence,
    )
  )
    return undefined;
  // "Currently earning 300,000-600,000 THB/month" is a range, and a card that
  // prints the top of it is quoting the best month as if it were the rent.
  if (/[0-9][0-9,]*\s*(?:-|–|to)\s*[0-9][0-9,]*/.test(sentence)) return undefined;
  let n = parseFloat(m[1].replace(/,/g, ""));
  if (!Number.isFinite(n)) return undefined;
  // "120K baht a month".
  if (m[2]) n *= 1000;
  // A monthly rent outside this range is a sale price or a typo, not income.
  if (n < 3000 || n > 2_000_000) return undefined;
  const annualisable =
    !/for (?:six|three|two|one|a|[1-9]|1[01]) months?|short[- ]term|high season|per night|nightly|daily/.test(
      sentence,
    );
  return { amount: Math.round(n), annualisable };
}

export function saleSignals(p: Property): SaleSignals | undefined {
  if (p.listing_type === "rent") return undefined;
  const text = `${p.title}\n${p.description}`.toLowerCase();
  const out: SaleSignals = {};

  const reduced = parsePriceReduced(text, p.price);
  if (reduced) out.priceReducedFrom = reduced;

  if (/\btenant(ed|s)?\b|rented until|lease in place|sold with a tenant|currently let\b/.test(text)) {
    out.tenanted = true;
    const until = parseTenantedUntil(text);
    if (until) out.tenantedUntil = until;
  }

  if (/brand[- ]new|newly built|new build|just completed|never lived in|new development/.test(text))
    out.brandNew = true;

  if (/sea[- ]?view|ocean view|seaview/.test(text) && !/no sea.?view/.test(text))
    out.seaView = true;

  const tenure = parseTenure(text);
  if (tenure.length) out.tenure = tenure;

  if (OFF_PLAN.test(text)) out.offPlan = true;

  const income = parseMonthlyIncome(text);
  if (income) {
    out.monthlyIncome = income.amount;
    // A yield needs a real asking price behind it. The Aceller reservation
    // resale carries its transfer fee in `price`, not the unit price, which
    // is exactly the kind of row that would print a 150% return.
    if (income.annualisable && p.price && p.price >= 1_000_000) {
      const y = ((income.amount * 12) / p.price) * 100;
      if (y >= 1 && y <= 15) out.grossYield = Math.round(y * 10) / 10;
    }
  }

  return Object.keys(out).length > 0 ? out : undefined;
}

/** Is the tenancy still running today? A date that has passed is not a tenant. */
export function isTenantedNow(p: Property, now = Date.now()): boolean {
  const s = p.signals;
  if (!s?.tenanted) return false;
  if (!s.tenantedUntil) return true;
  return new Date(`${s.tenantedUntil}T23:59:59Z`).getTime() > now;
}

/**
 * Reading an inbound enquiry before anyone has to.
 *
 * Of the first 42 leads, 6 were not customers: three from one foreign agent
 * wanting to place her clients, two from a directory selling listings, and one
 * from a villa owner offering his house. They all arrived looking exactly like
 * the other 36 in the alert, so each cost a read before it could be dismissed.
 *
 * Brokerage in Thailand is reserved for Thai nationals, so a foreign agent
 * asking to co-broke is not a lead and never becomes one. An owner offering a
 * property is the opposite — that is stock, and it should not be thrown away
 * with the agents, which is why this returns what kind it is and not a verdict.
 *
 * It flags; it never rejects. A customer who happens to use the word "agent"
 * still lands in the inbox and still gets answered.
 */

export type LeadKind = "customer" | "agent" | "spam" | "owner";

export interface Triage {
  kind: LeadKind;
  /** Why it was flagged, in a few words, for the alert and the admin list. */
  reason?: string;
}

const RULES: { kind: LeadKind; reason: string; test: RegExp }[] = [
  {
    kind: "owner",
    reason: "owner offering a property",
    test: /\b(list(ing)?|rent out|sell)\s+(my|our)\s+(villa|house|property|condo|apartment|home)\b|\bi\s+(?:am|'m)\s+the\s+owner\b|\badd\s+my\s+(villa|house|property|condo)\b/i,
  },
  {
    kind: "spam",
    reason: "directory or marketing pitch",
    test: /\b(catalog(ue)?|directory|listing\s+platform|seo\s+service|marketing\s+service|guest\s+post|backlink)\b|\badd\s+you\s+to\s+(the|our)\b|\bincrease\s+your\s+(bookings|sales|visibility)\b/i,
  },
  {
    kind: "agent",
    reason: "agent or agency",
    test: /\b(real\s+estate\s+agent|estate\s+agency|realtor|broker(age)?|co[-\s]?agent|buyer'?s\s+agent|relocation\s+(agency|company))\b|\b(i|we)\s+(?:am|'m|are)\s+(?:a|an)\s+[\w\s]{0,20}agent\b|\bsourcing\b|\bfor\s+(?:my|our)\s+clients?\b|\b(i|we)\s+have\s+(?:at\s+least\s+)?\d*\s*clients?\b|\bcommission\s+(split|share)\b|\bco[-\s]?brokerage\b/i,
  },
];

/**
 * Businesses that have written in before and are not customers. Company names
 * only — a person's email address is their own and does not belong in the
 * repository, so repeat senders are caught by the name they trade under.
 */
const KNOWN_SENDERS: { kind: LeadKind; reason: string; test: RegExp }[] = [
  {
    kind: "agent",
    reason: "agency that has written before",
    test: /\bphuket living\b/i,
  },
  {
    kind: "spam",
    reason: "directory that has written before",
    test: /touristinvited/i,
  },
];

/**
 * What kind of enquiry this is, read from the message alone. The visitor's own
 * words only — never the name, never the address, never where they are from.
 */
export function triageLead(message: string | null | undefined): Triage {
  const text = (message ?? "").trim();
  if (!text) return { kind: "customer" };
  for (const known of KNOWN_SENDERS) {
    if (known.test.test(text)) return { kind: known.kind, reason: known.reason };
  }
  for (const rule of RULES) {
    if (rule.test.test(text)) return { kind: rule.kind, reason: rule.reason };
  }
  return { kind: "customer" };
}

/** The line that goes at the top of the Telegram alert. */
export function triageHeading(kind: LeadKind): string | undefined {
  if (kind === "agent") return "⚠️ <b>น่าจะเป็นเอเจนต์ — ข้ามได้</b>";
  if (kind === "spam") return "⚠️ <b>น่าจะเป็นสแปม — ข้ามได้</b>";
  if (kind === "owner") return "🏠 <b>เจ้าของบ้านเสนอให้ลง — ของเข้า</b>";
  return undefined;
}

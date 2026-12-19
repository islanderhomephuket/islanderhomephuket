/**
 * The WhatsApp message a visitor sends from a property page.
 *
 * Every button on a property page — the enquiry panel, the mobile bar, the
 * header "Enquire" — sends this, so the chat opens with the property ID, the
 * name, the price and the link already in it. Before 10/12/2026 the header and
 * floating buttons sent an empty chat, and 1 in 5 enquiries had to be asked
 * "which property?" before anything else could happen.
 */

export type EnquiryType = "general" | "viewing";

export interface EnquiryListing {
  ref: string;
  title: string;
  price: string;
  url: string;
  term?: string | null;
  /** A sale listing: the opening question is about buying, not renting. */
  sale?: boolean;
}

/** One-tap questions on a sale listing, the ones a buyer has to settle first. */
export const BUYER_QUESTIONS = [
  { label: "Freehold or leasehold?", ask: "Is it freehold or leasehold, and can a foreigner buy it?" },
  { label: "Total buying costs?", ask: "What are the transfer costs, taxes and yearly fees on top of the price?" },
  { label: "When can I view it?", ask: "I would like to view it. My preferred date is: " },
] as const;

export function buyerQuestionMessage(l: EnquiryListing, ask: string): string {
  return [
    `Hello, I am interested in buying Property ID: ${l.ref} — ${l.title} (${l.price}).`,
    l.url,
    ask,
    "(Sent from islanderhomephuket.com, buyer question)",
  ].join("\n");
}

const TYPE_LABEL: Record<EnquiryType, string> = {
  general: "General enquiry",
  viewing: "Viewing request",
};

export function enquiryMessage(
  l: EnquiryListing,
  type: EnquiryType = "general",
  source = "listing page",
  /**
   * What the visitor answered before they tapped the button, already joined
   * into one line. Without it the chat opens with a message that says only
   * that someone is interested, which is what we knew from the click — the
   * answers are the reason the first reply can be the useful one.
   */
  answers?: string,
): string {
  return [
    `Hello, I am interested in Property ID: ${l.ref} — ${l.title} (${l.price}).`,
    l.url,
    `Enquiry: ${TYPE_LABEL[type]}${l.term ? ` · Rental term: ${l.term}` : ""}`,
    answers || null,
    // With answers in hand the closing line must not ask again for what was
    // just said: a buyer who has told us they want freehold should not read
    // their own message asking what the ownership is.
    type === "viewing"
      ? "Could you please arrange a viewing? My preferred date is: "
      : answers
        ? l.sale
          ? "Could you please send me the costs on top of the price and a time to view it?"
          : "Could you please confirm it is available and suggest a time to view it?"
        : l.sale
          ? "Could you please tell me the ownership type, the total buying costs and when I could view it?"
          : "Could you please provide more information and arrange a viewing?",
    `(Sent from islanderhomephuket.com, ${source})`,
  ]
    .filter(Boolean)
    .join("\n");
}

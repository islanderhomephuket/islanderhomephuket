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
}

const TYPE_LABEL: Record<EnquiryType, string> = {
  general: "General enquiry",
  viewing: "Viewing request",
};

export function enquiryMessage(
  l: EnquiryListing,
  type: EnquiryType = "general",
  source = "listing page",
): string {
  return [
    `Hello, I am interested in Property ID: ${l.ref} — ${l.title} (${l.price}).`,
    l.url,
    `Enquiry: ${TYPE_LABEL[type]}${l.term ? ` · Rental term: ${l.term}` : ""}`,
    type === "viewing"
      ? "Could you please arrange a viewing? My preferred date is: "
      : "Could you please provide more information and arrange a viewing?",
    `(Sent from islanderhomephuket.com, ${source})`,
  ].join("\n");
}

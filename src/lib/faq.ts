/**
 * The questions every foreign buyer asks before they enquire.
 *
 * These are the searches with no listing behind them — "can a foreigner buy a
 * house in Phuket", "what are the transfer fees" — and the ones a buyer needs
 * answered before an enquiry is worth anything. Every figure here matches the
 * buying guide, which was checked against the Civil and Commercial Code and the
 * Condominium Act; nothing gets a number it cannot support.
 */

export interface Faq {
  q: string;
  a: string;
}

export const BUY_FAQS: Faq[] = [
  {
    q: "Can a foreigner buy property in Phuket?",
    a: "Yes, with one limit: a foreigner cannot own land in their own name. You can own a condominium unit freehold, and you can hold a house or villa through a registered lease of the land, or own the building separately from the land it stands on. Which route fits depends on the property, and it is a question for a Thai property lawyer before you sign anything.",
  },
  {
    q: "What can a foreigner own freehold in Phuket?",
    a: "A condominium unit. Under Thailand's Condominium Act, foreign buyers together can own up to 49% of the total saleable floor area of a building. Inside that quota the unit is registered in your own name, and you can sell it, mortgage it or leave it to your heirs like any other owner.",
  },
  {
    q: "How does a 30-year lease on a Phuket villa work?",
    a: "Section 540 of the Civil and Commercial Code caps a registered lease at 30 years. Leases longer than three years are registered at the Land Office, with a registration fee of 1% of the rent for the whole term. Renewal clauses are common, but a Supreme Court ruling has treated pre-agreed renewals stacked into a 90-year arrangement as an attempt to get around the 30-year ceiling — so treat a renewal as a promise to be reviewed by your lawyer, not as a guarantee.",
  },
  {
    q: "What taxes and fees are payable when buying property in Phuket?",
    a: "Transfer fee 2% of the appraised value, usually split 50/50. Specific Business Tax 3.3%, paid by the seller if they have owned the property less than five years; where it does not apply, stamp duty of 0.5% does instead. Withholding tax varies with the seller's tax position. Who pays what is negotiable and belongs in the sale agreement in writing.",
  },
  {
    q: "Do I need to transfer the purchase money from abroad?",
    a: "For a condominium bought freehold, yes — the purchase funds must be remitted into Thailand in foreign currency and converted to baht, and your Thai bank issues the foreign exchange transaction record the Land Office needs at registration. Send the money in the buyer's own name and keep every bank document.",
  },
  {
    q: "How long does buying a property in Phuket take?",
    a: "A resale with clean title and no mortgage usually runs four to eight weeks: reservation, due diligence on the title and the seller, the sale agreement, then transfer at the Land Office where payment and the deed change hands on the same day. Off-plan runs to the developer's construction schedule instead.",
  },
  {
    q: "What should be checked before I pay a deposit?",
    a: "The title deed and its type, that the seller is the registered owner, that there is no mortgage or other encumbrance, the building permit and that what was built matches it, access to the road, and — in a condominium — the foreign ownership quota and any outstanding common-area fees. This is what a Thai property lawyer is for, and it costs a fraction of the deposit.",
  },
];

/** The money-first subset, for the budget pages. */
export const BUY_BUDGET_FAQS: Faq[] = [
  BUY_FAQS[3],
  BUY_FAQS[1],
  BUY_FAQS[4],
  BUY_FAQS[0],
];

/**
 * The rental side. Same rule as above — nothing here gets a figure we cannot
 * stand behind, and the terms quoted are what our own landlords ask for, which
 * is not the same thing as a law.
 */
export const RENT_FAQS: Faq[] = [
  {
    q: "What is the minimum rental period in Phuket?",
    a: "Nearly every long-term listing on this site is a one-year contract, and that is what the rent quoted assumes. Shorter stays are possible on some properties at a higher monthly rate, and anything under 30 days is short-term accommodation, which falls under the Hotel Act and only licensed properties may offer.",
  },
  {
    q: "How much deposit do I have to pay?",
    a: "Two months' rent as a security deposit plus the first month in advance is the normal move-in payment on a yearly contract. The deposit is refundable at the end of the term, less anything owed for damage or unpaid bills — get the condition of the property recorded in writing and photographed on the day you move in.",
  },
  {
    q: "Are utilities included in the rent?",
    a: "No, water and electricity are billed on top and paid monthly on your meter reading. A house or villa is usually charged at the government rate; a condominium building often charges its own rate, which can be higher. Ask for the actual rate before you sign — on an air-conditioned villa this is a real number, not a rounding error.",
  },
  {
    q: "Does the tenant pay an agency fee?",
    a: "No. Our commission is paid by the landlord, so the rent you are quoted is the rent you pay. Anyone asking a tenant for a separate finder's fee on a long-term rental is not working the way this market normally works.",
  },
  {
    q: "What is usually included on a pool villa rental?",
    a: "On most yearly villa contracts the landlord keeps the pool serviced and the garden maintained, and the listing says so. Cleaning inside the house, internet and the bills are normally yours. It varies by property, so check what the listing states rather than assuming.",
  },
  {
    q: "Can a foreigner rent a house in Phuket, and do I need a visa?",
    a: "Yes, renting is open to foreigners with no ownership restrictions. You do not need a particular visa to sign a lease, but your landlord is required by law to report a foreign tenant's address to Immigration, so expect to hand over a passport copy at signing.",
  },
  {
    q: "Should the lease be registered at the Land Office?",
    a: "A lease longer than three years must be registered at the Land Office to be enforceable for its full term, with a registration fee of 1% of the total rent. A standard one-year contract does not need registering — the usual arrangement is a one-year term with an agreed renewal.",
  },
  {
    q: "Are pets allowed?",
    a: "It depends on the owner and, in a condominium, on the building's rules — many buildings do not allow pets at all. Tell us at the start if you have one; it narrows the list quickly and saves everybody a viewing that was never going to work.",
  },
];

/** The money-first subset, for the rental budget pages. */
export const RENT_BUDGET_FAQS: Faq[] = [
  RENT_FAQS[1],
  RENT_FAQS[2],
  RENT_FAQS[3],
  RENT_FAQS[0],
];

/**
 * Hotels are a business, not a home, and the questions are not the ones on
 * either list above. Kept deliberately short: what stops a deal, not a primer.
 */
export const HOTEL_FAQS: Faq[] = [
  {
    q: "Do I need a hotel licence to operate in Phuket?",
    a: "To run a hotel in Thailand you need a licence under the Hotel Act, granted for the building and held by its operator. A ministerial regulation exempts only very small properties — broadly up to four rooms and twenty guests, run as supplementary income — and that is no help at the size of a real hotel. Letting rooms for stays under 30 days without a licence is an offence, so the licence is the first thing to verify, not the last.",
  },
  {
    q: "Does the licence transfer with the hotel?",
    a: "Not automatically. A hotel licence is tied to the building and the person operating it, so a new operator normally has to have it transferred or reissued in their name, and that depends on the building still meeting the requirements it was licensed under. Make the deal conditional on it. A building that cannot be licensed as it stands is a different asset at a different price.",
  },
  {
    q: "Can a foreigner own or run a hotel in Phuket?",
    a: "A foreigner cannot own the land, which is why hotels are usually taken on a registered lease or held through a Thai company. Hotel and restaurant services are also restricted businesses for foreigners under the Foreign Business Act, so the operating company is normally majority Thai-owned or holds a foreign business licence. This is the part to take to a Thai lawyer before money moves, not after.",
  },
  {
    q: "What is key money on a hotel lease?",
    a: "An upfront payment to the landlord for the right to take over the lease, on top of the rent and the security deposit. Key money is normally non-refundable, so what it buys — the term, the renewals, the fixtures, the goodwill — belongs in the lease in writing. The security deposit is a different thing and is refundable at the end of the term.",
  },
  {
    q: "What should be checked before taking on a hotel?",
    a: "The last two or three years of accounts, occupancy and average room rate, the licence and building permit, the land title and the landlord's right to lease it, the staff contracts and any severance owed, the forward bookings and OTA contracts you are inheriting, and the condition of the plant — air conditioning, lifts, water and power. A lease over three years must be registered at the Land Office to be enforceable for its full term.",
  },
];

export const faqsFor = (intent: "buy" | "rent") =>
  intent === "buy" ? BUY_FAQS : RENT_FAQS;

export const budgetFaqsFor = (intent: "buy" | "rent") =>
  intent === "buy" ? BUY_BUDGET_FAQS : RENT_BUDGET_FAQS;

/** FAQPage structured data. Answers are plain text — no markup inside. */
export function faqJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/**
 * The visa guide's questions, for /phuket-property-and-thailand-visa-guide.
 *
 * Immigration is the one subject on this site where a confident sentence can
 * cost a reader a great deal of money, so every answer here says who to
 * confirm it with, and nothing is stated as settled that the page itself
 * marks as pending. Where sources conflict — the three-year lease above all —
 * the answer says so rather than picking the convenient side.
 */
export const VISA_FAQS: Faq[] = [
  {
    q: "Can buying a villa give me a Thai visa?",
    a: "Not on its own. A foreigner cannot own land in Thailand, so a villa is normally held on a registered lease or through a Thai company, and the reduced property investment route is reported to require a completed condominium registered in your own personal name. A villa can be an excellent purchase; it is not a visa. Confirm your own position with a Thai immigration lawyer before you buy.",
  },
  {
    q: "Can a foreigner buy a condominium in Phuket?",
    a: "Yes, freehold, in your own name. Under the Condominium Act foreign buyers together may own up to 49% of a building's total saleable floor area, and a building already at its quota cannot register another foreign owner whatever the price. Check the quota before you pay a deposit, not after.",
  },
  {
    q: "Does a completed THB 3 million condominium qualify?",
    a: "It is reported to, provided the unit is completed, registered in your personal name, purchased on or after 1 October 2025 from a Thai developer or a Thai owner, and within the building's foreign ownership quota. A resale bought from a foreign owner is reported not to qualify under this route. Get written confirmation before you commit.",
  },
  {
    q: "Can a three-year lease qualify?",
    a: "A three-year lease with a total value of about THB 3.06 million is described as a qualifying option, but the sources are not consistent on it and at least one states the reduced route covers freehold condominium ownership only. Do not sign a lease for this purpose until the authorised operator has confirmed in writing that your specific arrangement qualifies.",
  },
  {
    q: "Can an off-plan condominium qualify?",
    a: "Not until it is completed and registered in your name. Off-plan is where the discounts are, and it is exactly where this route stops working — a unit that completes next year does nothing for an application this year.",
  },
  {
    q: "Can a foreign-owned company purchase qualify?",
    a: "The route is reported to require ownership in the applicant's own personal name, so a unit held through a company is not expected to qualify. A company structure may still be the right answer for other reasons; it is a question for your lawyer, and the answer changes what you can apply for.",
  },
  {
    q: "Is this permanent residency?",
    a: "No. It is a permission to stay that is renewed each year while the qualifying investment is maintained, with 90-day address reporting like most long-stay permissions. It is not permanent residency, it is not citizenship, and it carries no independent right to work in Thailand.",
  },
  {
    q: "Can my family join me?",
    a: "A legally recognised spouse, unmarried children under 20 and parents over 50 are reported to be eligible, subject to the applicable conditions and to supporting documents — marriage and birth certificates, usually legalised and translated. Confirm the current position for each family member before you apply.",
  },
  {
    q: "What happens if I sell my property?",
    a: "The investment is the basis of the permission, so selling the property removes the basis for it. If you are thinking of selling, speak to your immigration lawyer before you list, not after you accept an offer.",
  },
  {
    q: "Should I confirm visa eligibility before purchasing?",
    a: "Always, and in writing. Decide which immigration route you qualify for, have it confirmed by an authorised operator or a Thai immigration lawyer, and only then choose the property that fits it. Doing it the other way round is how people end up owning a perfectly good condominium that does not do the one thing they bought it for.",
  },
];

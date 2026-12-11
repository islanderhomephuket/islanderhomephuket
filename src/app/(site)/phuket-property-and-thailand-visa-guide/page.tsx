import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { FaqSection } from "@/components/property/faq-section";
import { CtaBand } from "@/components/home/cta-band";
import { VISA_FAQS } from "@/lib/faq";
import { breadcrumbJsonLd } from "@/lib/seo";
import {
  VISA_GUIDE_PATH,
  VISA_GUIDE_PHOTO,
  VISA_GUIDE_REVIEWED,
  VISA_DISCLAIMER,
} from "@/lib/visa-guide";

export const metadata: Metadata = {
  title: "Buying Property in Phuket: Thailand Visa Options Explained",
  description:
    "Explore Thailand visa options for Phuket property buyers, including the THB 3 million property investment route, LTR, Thailand Privilege, retirement and DTV.",
  alternates: { canonical: VISA_GUIDE_PATH },
};

/**
 * The one page on this site where being wrong costs the reader money.
 *
 * Every figure below is what the sources report, and says so. Where they
 * disagree — the three-year lease, whether applications are open today — the
 * page says they disagree instead of picking the convenient answer, and sends
 * the reader to a lawyer. Nothing here promises a visa, because nothing about
 * buying a property in Thailand grants one.
 */

/** A paragraph list, so the copy stays readable and apostrophes stay plain. */
function Prose({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="mt-6 max-w-3xl space-y-5 leading-relaxed text-paper/75">
      {paragraphs.map((p) => (
        <p key={p.slice(0, 40)}>{p}</p>
      ))}
    </div>
  );
}

/** What we could not confirm, said out loud rather than buried. */
function Pending({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 flex max-w-3xl gap-3 border border-sand bg-ink/60 p-5">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-paper/50" />
      <p className="text-sm leading-relaxed text-paper/60">{children}</p>
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-6 max-w-3xl space-y-3 text-paper/75">
      {items.map((i) => (
        <li key={i.slice(0, 40)} className="flex gap-3 leading-relaxed">
          <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-paper/40" />
          <span>{i}</span>
        </li>
      ))}
    </ul>
  );
}

const OPTION_A = [
  "Minimum qualifying property value of THB 3 million.",
  "The unit must be a completed condominium.",
  "It must be registered in the applicant's own personal name.",
  "It must be purchased on or after 1 October 2025.",
  "It must be purchased from a Thai developer or a Thai property owner.",
  "It is subject to the building's foreign ownership quota — by law no more than 49% of a condominium's saleable area may be foreign-owned, and a building already at its quota cannot register another foreign name whatever the price.",
  "A resale bought from a foreign owner is reported not to qualify under this route.",
  "An off-plan unit does not qualify until it is completed and registered in your name.",
];

const OPTION_B = [
  "A three-year qualifying lease.",
  "A total qualifying lease value of approximately THB 3.06 million.",
  "The arrangement must satisfy the applicable programme requirements, reported to include a properly registered lease and documented proof of payment.",
  "Confirmation from the authorised operator, in writing, before you sign anything.",
];

const STAY = [
  "Initial permission to stay: 90 days.",
  "A subsequent 12-month extension, granted on the strength of the certified investment.",
  "Annual renewal after that, for as long as the conditions are still met.",
  "90-day address reporting, as with most long-stay permissions in Thailand.",
  "The investment has to be maintained. Sell the property, or let a qualifying lease lapse, and the basis for the permission goes with it.",
  "No independent right to work. This permission carries no work permit and does not entitle you to take employment in Thailand.",
];

const TIMELINE: { date: string; body: string }[] = [
  {
    date: "3 October 2026",
    body: "Thailand Longstay is reported to have paused new applications and renewals.",
  },
  {
    date: "Late October 2026",
    body: "Processing is reported to have restarted outside Bangkok.",
  },
  {
    date: "November 2026",
    body: "New applications for properties outside Bangkok, including Phuket, are reported to have been accepted again.",
  },
];

const PROCESS: { step: string; body: string }[] = [
  {
    step: "Choose the property",
    body: "With the route's conditions already in hand — the quota check, completed not off-plan, the seller's nationality — rather than after a deposit is down.",
  },
  {
    step: "Complete the purchase or the qualifying lease",
    body: "Registered in your own personal name, with the payment trail documented from your own account.",
  },
  {
    step: "Prepare the documents",
    body: "Title deed, payment receipts, proof that registration is complete, passport and immigration papers.",
  },
  {
    step: "Submit through an authorised operator",
    body: "Applications are reported to run through operators approved by the Tourism Authority of Thailand, who check the file before immigration sees it.",
  },
  {
    step: "Certification",
    body: "The investment is certified — a step reported to involve the Ministry of Tourism and Sports.",
  },
  {
    step: "Provincial immigration appointment",
    body: "At the office for the province the property is in. For a Phuket property, that is Phuket Immigration.",
  },
  {
    step: "Initial permission, then the extension",
    body: "90 days first, then the 12-month extension on the certified investment.",
  },
];

const FEES: { item: string; figure: string }[] = [
  { item: "One-time membership fee", figure: "THB 6,000" },
  { item: "Visa fee", figure: "THB 27,000 per 12-month period" },
  { item: "Initial permission to stay", figure: "90 days" },
  { item: "Subsequent extension", figure: "12 months" },
];

const DOCUMENTS = [
  "Property title deed, or equivalent ownership documentation.",
  "Developer or project payment receipt, where applicable.",
  "Proof that ownership registration is complete.",
  "A photograph of the applicant with the property.",
  "Passport and current immigration documents.",
  "Anything further the authorised operator asks for.",
];

const CONSIDERATIONS: { title: string; body: string }[] = [
  {
    title: "Completed, not off-plan",
    body: "Off-plan is where the discounts are. It is also where this route stops working: nothing qualifies until the building is finished and the unit is registered in your name.",
  },
  {
    title: "Personal name, not a company",
    body: "The route is reported to require personal ownership. A unit held through a Thai company may be a sound structure for other reasons; it is not expected to qualify here.",
  },
  {
    title: "Freehold versus leasehold",
    body: "A foreigner can own a condominium freehold inside the 49% quota. Land cannot be owned, which is why a villa is normally a registered lease or a company structure — and which one you have changes both what you own and which routes are open to you.",
  },
  {
    title: "Annual renewal",
    body: "This is a permission you re-earn every year against conditions that have to still be true, not a status you acquire once and keep.",
  },
  {
    title: "Your own lawyer",
    body: "Not the seller's, not the agent's, not the operator's. Quota, title, lease registration, payment trail. It costs a fraction of the deposit.",
  },
  {
    title: "The property has to make sense on its own",
    body: "If a purchase only works because of the visa, and the visa rules move — as they have twice in two months — you are left holding a property you bought for the wrong reason. Buy something you would be content to own if the programme closed tomorrow.",
  },
];

const PATHWAYS: { name: string; body: string; href: string; label: string }[] = [
  {
    name: "Long-Term Resident (LTR) visa",
    body: "A 10-year visa (5+5) run by the Board of Investment in four categories: wealthy global citizens, wealthy pensioners, work-from-Thailand professionals and highly skilled professionals. Financial and income criteria apply. Property can count towards the asset test in some categories, but the visa is granted on the category, never on the purchase.",
    href: "https://ltr.boi.go.th",
    label: "ltr.boi.go.th",
  },
  {
    name: "Thailand Privilege",
    body: "A paid membership that carries a long-stay privilege entry visa, in tiers from five years upward. It is a membership you buy, entirely separate from owning property, and it is the route many owners use while they decide on anything longer.",
    href: "https://www.thailandprivilege.co.th",
    label: "thailandprivilege.co.th",
  },
  {
    name: "Retirement visa (Non-Immigrant O-A / O-X)",
    body: "For applicants aged 50 and over, on a deposit or income test, renewed annually with 90-day reporting and health insurance conditions. The most common route among older owners in Phuket — and nothing to do with the property itself.",
    href: "https://www.thaievisa.go.th",
    label: "thaievisa.go.th",
  },
  {
    name: "Destination Thailand Visa (DTV)",
    body: "A five-year multiple-entry visa for remote workers and people here on long soft-power activities, 180 days per entry, extendable once per entry. Financial evidence required. It is not a work permit for Thai employment and it is not linked to property.",
    href: "https://www.thaievisa.go.th",
    label: "thaievisa.go.th",
  },
];

const OFFICIAL = [
  { name: "Thai Immigration Bureau", href: "https://www.immigration.go.th" },
  { name: "Ministry of Foreign Affairs", href: "https://www.mfa.go.th" },
  { name: "Thai e-Visa", href: "https://www.thaievisa.go.th" },
  { name: "BOI — LTR visa", href: "https://ltr.boi.go.th" },
];

export default function VisaGuidePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              {
                name: "Phuket property and Thailand visa guide",
                path: VISA_GUIDE_PATH,
              },
            ]),
          ),
        }}
      />

      {/* Hero */}
      <section className="relative flex min-h-[60vh] items-end overflow-hidden pb-14 pt-32">
        <Image
          src={VISA_GUIDE_PHOTO}
          alt="Lakefront pool villa at Cherng Talay, Phuket, seen from the pool terrace"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/40" />
        <Container className="relative">
          <p className="kicker text-paper/60">Property ownership &amp; long-term stay</p>
          <h1 className="display-caps mt-3 max-w-4xl text-4xl text-paper sm:text-5xl md:text-6xl">
            Buying property in Phuket: Thailand visa options explained
          </h1>
          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-paper/70">
            {VISA_DISCLAIMER}
          </p>
          <p className="mt-4 text-xs uppercase tracking-[0.16em] text-paper/45">
            Last reviewed {VISA_GUIDE_REVIEWED}
          </p>
        </Container>
      </section>

      {/* 1 */}
      <section className="bg-charcoal py-20">
        <Container>
          <SectionHeading
            kicker="Start here"
            title="Does buying property in Thailand give you a visa?"
          />
          <Prose
            paragraphs={[
              "No — not by itself, and this is the most expensive misunderstanding in the Phuket market.",
              "Thailand has no residence-by-investment programme in the sense Portugal or Greece had one. Buying a condominium in your own name gives you a title deed. It does not give you the right to live in the country, and the officer at the airport is not looking at your title deed.",
              "What property can do is support a separate application. There is a long-stay route that counts a qualifying property as the thing that makes you eligible, and there are other visas — LTR, Thailand Privilege, retirement, DTV — where property is irrelevant to whether you qualify but very relevant to how you actually live once you have one.",
              "So the order matters. Work out which route you qualify for, have it confirmed in writing, and only then choose the property that fits it. A villa bought for the view is a fine purchase. It is not a visa.",
            ]}
          />
        </Container>
      </section>

      {/* 2 */}
      <section className="bg-ink py-20">
        <Container>
          <SectionHeading
            kicker="The reduced route"
            title="What is the THB 3 million property investment route?"
          />
          <Prose
            paragraphs={[
              "Thailand has long had a property-linked long-stay route built on a THB 10 million investment threshold, with the investment required to be maintained for the life of the permission to stay.",
              "From 1 October 2025, a reduced route with a THB 3 million threshold is reported to operate under Immigration Bureau Orders 237/2568 and 238/2568. The reported division between them: 237/2568 covers the applicant's entry status and the first short permission to stay, and 238/2568 sets the criteria and the documents for the 12-month extension that follows it.",
              "The reduced route is not the same thing at a lower price. It carries conditions the THB 10 million route does not, and it runs through a certification step — reported to involve the Ministry of Tourism and Sports and an operator approved by the Tourism Authority of Thailand — before any immigration office opens the file.",
            ]}
          />
          <Pending>
            PENDING CONFIRMATION BY THAI IMMIGRATION COUNSEL — the text of Orders
            237/2568 and 238/2568, how responsibility divides between them, and
            whether any later order has amended either.
          </Pending>
        </Container>
      </section>

      {/* 3 */}
      <section className="bg-charcoal py-20">
        <Container>
          <SectionHeading
            kicker="Two options"
            title="The two property investment options"
            description="There is no third route on this page."
          />

          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <div className="border border-sand bg-ink p-8">
              <p className="kicker text-paper/55">Option A</p>
              <h3 className="mt-3 font-display text-2xl font-semibold text-paper">
                Purchase a completed condominium
              </h3>
              <Bullets items={OPTION_A} />
              <p className="mt-6 max-w-3xl text-sm leading-relaxed text-paper/60">
                Two of those cost people money in practice. The quota check
                belongs in your lawyer&apos;s due diligence before a deposit,
                not after it. And a unit that completes next year does nothing
                for an application this year.
              </p>
            </div>

            <div className="border border-sand bg-ink p-8">
              <p className="kicker text-paper/55">Option B</p>
              <h3 className="mt-3 font-display text-2xl font-semibold text-paper">
                Three-year property lease
              </h3>
              <Bullets items={OPTION_B} />
              <p className="mt-6 max-w-3xl text-sm leading-relaxed text-paper/60">
                A lease signed on the assumption that it qualifies, which then
                does not, is money spent for nothing.
              </p>
            </div>
          </div>

          <Pending>
            PENDING CONFIRMATION BY THAI IMMIGRATION COUNSEL — whether a
            three-year lease is currently accepted, and on what terms. Sources
            conflict: several describe the lease route plainly, at least one
            states that the reduced route covers freehold condominium ownership
            only. Confirm this before acting on Option B.
          </Pending>
        </Container>
      </section>

      {/* 4 */}
      <section className="bg-ink py-20">
        <Container>
          <SectionHeading
            kicker="What you get"
            title="How long can you stay in Thailand?"
          />
          <Bullets items={STAY} />
          <Pending>
            PENDING CONFIRMATION — renewal conditions, and what happens in
            practice at the first annual renewal.
          </Pending>
        </Container>
      </section>

      {/* 5 */}
      <section className="bg-charcoal py-20">
        <Container>
          <SectionHeading
            kicker="Availability"
            title="Is the programme currently open?"
            description="This is the part that changes fastest, and the part no website should state as settled."
          />
          <ol className="mt-10 max-w-3xl space-y-6">
            {TIMELINE.map((t) => (
              <li key={t.date} className="border-l border-sand pl-6">
                <p className="text-xs uppercase tracking-[0.16em] text-paper/50">
                  {t.date}
                </p>
                <p className="mt-2 leading-relaxed text-paper/75">{t.body}</p>
              </li>
            ))}
          </ol>
          <Prose
            paragraphs={[
              "Confirm current availability directly with an authorised operator, in writing, on the day you intend to apply. None of the above is an Immigration Bureau announcement — it is reported operator activity, and operator activity has changed twice in two months.",
            ]}
          />
          <Pending>
            PENDING CONFIRMATION BY THAI IMMIGRATION COUNSEL — the November 2026
            item in particular. The October pause is widely reported and the
            late-October restart outside Bangkok has partial support; we have
            not found an independent source confirming that new applications for
            Phuket properties reopened in November.
          </Pending>
        </Container>
      </section>

      {/* 6 */}
      <section className="bg-ink py-20">
        <Container>
          <SectionHeading kicker="Step by step" title="The application process" />
          <ol className="mt-10 grid max-w-4xl gap-6 sm:grid-cols-2">
            {PROCESS.map((p, i) => (
              <li key={p.step} className="border border-sand bg-charcoal p-6">
                <p className="font-display text-sm tabular-nums text-paper/45">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-paper">
                  {p.step}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-paper/65">
                  {p.body}
                </p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* 7 */}
      <section className="bg-charcoal py-20">
        <Container>
          <SectionHeading
            kicker="Costs"
            title="Programme fees and processing"
            description="Reported figures, all subject to confirmation."
          />
          <div className="mt-10 max-w-3xl border border-sand">
            {FEES.map((f) => (
              <div
                key={f.item}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-sand px-6 py-5 last:border-b-0"
              >
                <span className="text-paper/70">{f.item}</span>
                <span className="font-display text-lg font-semibold text-paper">
                  {f.figure}
                </span>
              </div>
            ))}
          </div>
          <Prose
            paragraphs={[
              "These exclude the cost of the purchase itself — transfer fee, legal fees, and what it costs to hold the property each year.",
            ]}
          />
          <Pending>
            PENDING CONFIRMATION — current fees, directly with the authorised
            operator.
          </Pending>
        </Container>
      </section>

      {/* 8 + 9 */}
      <section className="bg-ink py-20">
        <Container>
          <div className="grid gap-14 lg:grid-cols-2">
            <div>
              <SectionHeading kicker="Paperwork" title="Documents you may need" />
              <Bullets items={DOCUMENTS} />
              <p className="mt-6 max-w-3xl text-sm leading-relaxed text-paper/60">
                The photograph requirement surprises people. It is reported to
                be a real part of the file.
              </p>
            </div>
            <div>
              <SectionHeading kicker="Who else" title="Family members" />
              <Bullets
                items={[
                  "A legally recognised spouse.",
                  "Unmarried children under 20.",
                  "Parents over 50.",
                ]}
              />
              <p className="mt-6 max-w-3xl text-sm leading-relaxed text-paper/60">
                Family applications are subject to the applicable conditions and
                to supporting documents — marriage and birth certificates,
                usually legalised and translated.
              </p>
              <Pending>
                PENDING CONFIRMATION — family eligibility and the documents
                required for each relationship.
              </Pending>
            </div>
          </div>
        </Container>
      </section>

      {/* 10 */}
      <section className="bg-charcoal py-20">
        <Container>
          <SectionHeading
            kicker="Before you buy"
            title="Important considerations"
          />
          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {CONSIDERATIONS.map((c) => (
              <div key={c.title} className="border border-sand bg-ink p-7">
                <h3 className="font-display text-lg font-semibold text-paper">
                  {c.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-paper/65">
                  {c.body}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* FAQ — this page owns the FAQPage structured data for these answers */}
      <FaqSection
        faqs={VISA_FAQS}
        kicker="Questions buyers ask"
        title="Property and visas in Thailand"
      />

      {/* Separate pathways */}
      <section className="bg-charcoal py-20">
        <Container>
          <SectionHeading
            kicker="Other routes"
            title="Separate pathways, not granted by owning property"
            description="Each of these is its own application with its own criteria. Owning a property in Phuket does not qualify you for any of them — though several are what Phuket owners actually use."
          />
          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            {PATHWAYS.map((p) => (
              <div key={p.name} className="border border-sand bg-ink p-8">
                <h3 className="font-display text-xl font-semibold text-paper">
                  {p.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-paper/65">
                  {p.body}
                </p>
                <a
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-paper/70 hover:text-paper"
                >
                  {p.label} <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs uppercase tracking-[0.14em] text-paper/45">
            <span className="text-paper/60">Official sources</span>
            {OFFICIAL.map((o) => (
              <a
                key={o.name}
                href={o.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-paper"
              >
                {o.name}
              </a>
            ))}
          </div>
        </Container>
      </section>

      {/* Close */}
      <section className="bg-ink py-16">
        <Container>
          <div className="max-w-3xl border border-sand p-8">
            <p className="text-sm leading-relaxed text-paper/70">
              {VISA_DISCLAIMER} Islander Home Phuket is a property agency, not an
              immigration adviser — we will happily introduce you to a Thai
              immigration lawyer before you commit to anything.
            </p>
            <p className="mt-4 text-xs uppercase tracking-[0.16em] text-paper/45">
              Last reviewed {VISA_GUIDE_REVIEWED}
            </p>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold uppercase tracking-[0.14em]">
              <Link href="/buy/condos" className="text-paper/70 hover:text-paper">
                Condominiums for sale →
              </Link>
              <Link
                href="/buy/pool-villas"
                className="text-paper/70 hover:text-paper"
              >
                Pool villas for sale →
              </Link>
              <Link href="/buy" className="text-paper/70 hover:text-paper">
                Everything for sale →
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}

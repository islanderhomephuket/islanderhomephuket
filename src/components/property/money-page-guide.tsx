/**
 * Guide copy for the handful of pages that carry the site's biggest searches.
 *
 * Search Console (Aug–Nov 2026) shows Google already matching these pages to
 * high-volume phrases — "luxury villa bang tao sale" (1,872 impressions),
 * "4 bedroom villa phuket sale" (1,478), "4 bedroom villa laguna phuket" (921),
 * "villa rental bang tao", "condo for rent phuket" — but at positions 20–50,
 * with nothing on the page beyond listing cards. Each guide adds what a
 * searcher actually asks: what it costs, what is on the market, who can own
 * it, how a lease works. Every number is computed from the live, available
 * listings on the page, so the copy cannot drift from the stock. Legal and
 * lease facts match the long-form guides they link to.
 */

import Link from "next/link";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { AREAS, whatsappLink } from "@/lib/constants";
import type { Property } from "@/lib/types";
import { isFreehold } from "@/lib/feature-pages";

/* ───────────────────────── stats ───────────────────────── */

const prices = (ps: Property[]) =>
  ps.map((p) => Number(p.price)).filter((n) => n > 0).sort((a, b) => a - b);

const median = (xs: number[]) =>
  xs.length === 0
    ? 0
    : xs.length % 2
      ? xs[(xs.length - 1) / 2]
      : (xs[xs.length / 2 - 1] + xs[xs.length / 2]) / 2;

/** ฿7M, ฿16.99M, ฿160,000 — sale prices in millions, rents in full. */
function baht(n: number, rent: boolean): string {
  if (rent || n < 1_000_000) return `฿${Math.round(n).toLocaleString("en-US")}`;
  const m = n / 1_000_000;
  const s = m >= 10 ? m.toFixed(1) : m.toFixed(2);
  return `฿${s.replace(/\.?0+$/, "")}M`;
}

const hasPool = (p: Property) =>
  /pool/i.test(`${p.title} ${p.description ?? ""} ${(p.features ?? []).join(" ")}`);

interface Stats {
  n: number;
  min: number;
  max: number;
  median: number;
  pools: number;
  byBeds: { beds: number; count: number; from: number; to: number }[];
  byArea: { name: string; slug: string; count: number; median: number }[];
}

function stats(ps: Property[]): Stats {
  const pr = prices(ps);
  const bedsMap = new Map<number, Property[]>();
  for (const p of ps) {
    const b = Number(p.bedrooms) || 0;
    bedsMap.set(b, [...(bedsMap.get(b) ?? []), p]);
  }
  const byBeds = [...bedsMap.entries()]
    .filter(([b]) => b > 0)
    .sort((a, b) => a[0] - b[0])
    .map(([beds, list]) => {
      const lp = prices(list);
      return { beds, count: list.length, from: lp[0] ?? 0, to: lp[lp.length - 1] ?? 0 };
    });
  const byArea = AREAS.map((a) => {
    const list = ps.filter((p) => p.area_slug === a.slug);
    return { name: a.name, slug: a.slug, count: list.length, median: median(prices(list)) };
  })
    .filter((a) => a.count > 0)
    .sort((a, b) => b.count - a.count);
  return {
    n: ps.length,
    min: pr[0] ?? 0,
    max: pr[pr.length - 1] ?? 0,
    median: median(pr),
    pools: ps.filter(hasPool).length,
    byBeds,
    byArea,
  };
}

/* ───────────────────────── copy ───────────────────────── */

interface Guide {
  /** Absolute `<title>` — the phrase people search, then the qualifiers. */
  title: (s: Stats) => string;
  description: (s: Stats) => string;
  kicker: string;
  heading: string;
  body: (s: Stats, rent: boolean, ps: Property[]) => React.ReactNode;
  faqs: (s: Stats, rent: boolean, ps: Property[]) => { q: string; a: React.ReactNode }[];
  /** Pre-filled WhatsApp message for the closing button. */
  ask: string;
}

const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="text-gold underline-offset-4 hover:underline">
    {children}
  </Link>
);

const bedsLine = (s: Stats, rent: boolean) =>
  s.byBeds
    .map((b) => `${b.count} with ${b.beds} bedroom${b.beds === 1 ? "" : "s"} (from ${baht(b.from, rent)})`)
    .join(", ");

/**
 * Villas-for-sale guide for an area: the live numbers, the area in a few true
 * sentences, the ownership rule, and FAQs built from the stock on the page.
 */
function villaSaleGuide(o: {
  area: string;
  /** Rewrites of what the area's searchers also type: "Nai Harn", "Pa Khlok". */
  alsoCalled: string;
  intro: React.ReactNode;
  ask: string;
}): Guide {
  return {
    title: (s) =>
      `${o.area} Villas for Sale, Phuket: ${s.n} Pool Villas${o.alsoCalled ? ` (${o.alsoCalled})` : ""}`,
    description: (s) =>
      `${s.n} villas for sale in ${o.area}, Phuket — ${baht(s.min, false)} to ${baht(s.max, false)}, median ${baht(s.median, false)}. ${s.byBeds
        .filter((b) => b.count >= 2)
        .map((b) => `${b.beds}-bed`)
        .join(", ")} pool villas.`,
    kicker: "Buyer's guide",
    heading: `Buying a villa in ${o.area}`,
    body: (s) => (
      <>
        {o.intro}
        <p>
          We have <strong>{s.n} villas for sale in {o.area}</strong> right now, from{" "}
          {baht(s.min, false)} to {baht(s.max, false)}; the middle of the list is about{" "}
          {baht(s.median, false)}. {s.pools} of them have a private pool. By size:{" "}
          {bedsLine(s, false)}.
        </p>
        <p>
          Foreigners cannot hold land in their own name in Thailand, so a villa is
          normally bought on a registered lease — the law caps each term at 30 years.
          Listings here are a mix of leasehold and freehold; when one says
          &ldquo;freehold&rdquo;, ask whose name the land title will be in. The{" "}
          <A href="/blog/buying-property-in-phuket-guide-for-foreigners">
            foreign buyer&apos;s guide
          </A>{" "}
          covers taxes and due diligence, and{" "}
          <A href="/blog/best-areas-to-buy-property-in-phuket">
            the best areas to buy in Phuket
          </A>{" "}
          compares {o.area} with the rest of the island.
        </p>
      </>
    ),
    faqs: (s, _r, ps) => {
      const four = s.byBeds.find((b) => b.beds === 4);
      return [
        {
          q: `How much does a villa in ${o.area} cost?`,
          a: `On our current list, ${baht(s.min, false)} to ${baht(s.max, false)}, median ${baht(s.median, false)}. ${s.byBeds
            .map((b) => `${b.beds}-bedroom from ${baht(b.from, false)} (${b.count})`)
            .join("; ")}.`,
        },
        ...(four
          ? [
              {
                q: `Do you have 4-bedroom villas for sale in ${o.area}?`,
                a: (
                  <>
                    Yes — {four.count} right now, {baht(four.from, false)} to{" "}
                    {baht(four.to, false)}:{" "}
                    {ps
                      .filter((p) => Number(p.bedrooms) === 4)
                      .slice(0, 12)
                      .map((p, i, arr) => (
                        <span key={p.slug}>
                          <A href={`/properties/${p.slug}`}>
                            {p.reference ?? p.title} ({baht(Number(p.price), false)})
                          </A>
                          {i < arr.length - 1 ? ", " : "."}
                        </span>
                      ))}
                  </>
                ),
              },
            ]
          : []),
        {
          q: `Can a foreigner buy a villa in ${o.area}?`,
          a: (
            <>
              Not the land in their own name. Villas are bought on a registered lease (up
              to 30 years per term); Thai-company structures with nominee shareholders are
              being actively investigated. See the{" "}
              <A href="/blog/buying-property-in-phuket-guide-for-foreigners">
                foreign buyer&apos;s guide
              </A>
              ; we introduce an independent Thai lawyer before you commit.
            </>
          ),
        },
      ];
    },
    ask: o.ask,
  };
}

/** "Villa", "House", "Condo" — how the area sale guides group the stock. */
const saleKind = (p: Property) => {
  const t = p.property_type ?? "";
  if (/villa/i.test(t)) return "villa";
  if (/condo|apartment/i.test(t)) return "condo";
  if (/house/i.test(t)) return "house";
  return "other";
};

/**
 * Everything-for-sale guide for an area page (/buy/thalang): what is on the
 * market by type, what it costs, what a foreigner can own, and the way into the
 * narrower pages. Every figure comes from the live listings on the page.
 */
function areaSaleGuide(o: {
  area: string;
  slug: string;
  intro: React.ReactNode;
  ask: string;
}): Guide {
  const group = (ps: Property[]) => {
    const of = (k: string) => ps.filter((p) => saleKind(p) === k);
    return [
      { key: "villa", label: "villas", list: of("villa") },
      { key: "house", label: "houses & townhouses", list: of("house") },
      { key: "condo", label: "condos", list: of("condo") },
    ].filter((g) => g.list.length > 0);
  };
  const range = (list: Property[]) => {
    const pr = prices(list);
    return pr.length ? `${baht(pr[0], false)}–${baht(pr[pr.length - 1], false)}` : "";
  };
  return {
    title: (s) => `Property for Sale in ${o.area}, Phuket: ${s.n} Villas, Houses & Condos`,
    description: (s) =>
      `${s.n} properties for sale in ${o.area}, Phuket — ${baht(s.min, false)} to ${baht(s.max, false)}, median ${baht(s.median, false)}.`,
    kicker: "Buyer's guide",
    heading: `Buying property in ${o.area}`,
    body: (s, _r, ps) => {
      const groups = group(ps);
      const freehold = ps.filter(isFreehold).length;
      return (
        <>
          {o.intro}
          <p>
            We have <strong>{s.n} properties for sale in {o.area}</strong> right now, from{" "}
            {baht(s.min, false)} to {baht(s.max, false)}; the middle of the list is about{" "}
            {baht(s.median, false)}.{" "}
            {groups.map((g, i) => (
              <span key={g.key}>
                {g.list.length} {g.label} ({range(g.list)}, median{" "}
                {baht(median(prices(g.list)), false)})
                {i < groups.length - 1 ? (i === groups.length - 2 ? " and " : ", ") : "."}
              </span>
            ))}{" "}
            {s.pools > 0 && <>{s.pools} have a private pool.</>}
          </p>
          <p>
            <strong>What a foreigner can own here.</strong> A condo unit can be bought
            freehold in your own name, within the building&apos;s 49% foreign quota. Land
            cannot, so a villa or house is normally bought on a registered lease of up to 30
            years per term.{" "}
            {freehold > 0 && (
              <>
                {freehold} of the {o.area} listings are offered with a freehold title — see{" "}
                <A href="/buy/freehold">freehold property for sale</A>.{" "}
              </>
            )}
            The{" "}
            <A href="/blog/buying-property-in-phuket-guide-for-foreigners">
              foreign buyer&apos;s guide
            </A>{" "}
            covers taxes, fees and the checks to run before you pay.
          </p>
          <p>
            Narrow it down: <A href={`/buy/${o.slug}/villas`}>{o.area} villas for sale</A>,{" "}
            <A href="/buy/luxury-villas">luxury villas from ฿20M</A>,{" "}
            <A href="/buy/sea-view">sea-view property</A>, or compare areas in{" "}
            <A href="/blog/best-areas-to-buy-property-in-phuket">
              the best areas to buy in Phuket
            </A>
            .
          </p>
        </>
      );
    },
    faqs: (s, _r, ps) => {
      const groups = group(ps);
      const pools = ps
        .filter(hasPool)
        .sort((a, b) => Number(a.price) - Number(b.price));
      return [
        {
          q: `How much does property in ${o.area} cost?`,
          a: `On our current list, ${baht(s.min, false)} to ${baht(s.max, false)}, median ${baht(s.median, false)}. ${groups
            .map((g) => `${g.label[0].toUpperCase()}${g.label.slice(1)}: ${g.list.length}, median ${baht(median(prices(g.list)), false)}`)
            .join("; ")}.`,
        },
        ...(pools.length > 0
          ? [
              {
                q: `What is the cheapest pool villa for sale in ${o.area}?`,
                a: (
                  <>
                    {pools.length} properties here have a private pool. The most affordable
                    right now: {listingLinks(pools, false, 5)}
                  </>
                ),
              },
            ]
          : []),
        {
          q: `Can a foreigner buy property in ${o.area}?`,
          a: (
            <>
              Yes — a condo freehold in your own name (within the 49% foreign quota), or a
              villa or house on a registered lease of up to 30 years per term. Thai-company
              structures with nominee shareholders are illegal. We introduce an independent
              Thai lawyer before you commit; details in the{" "}
              <A href="/blog/buying-property-in-phuket-guide-for-foreigners">
                foreign buyer&apos;s guide
              </A>
              .
            </>
          ),
        },
      ];
    },
    ask: o.ask,
  };
}

const areaLine = (s: Stats, rent: boolean, limit = 6) =>
  s.byArea.slice(0, limit).map((a, i, arr) => (
    <span key={a.slug}>
      <A href={`/rent/${a.slug}`}>{a.name}</A> {a.count} (median {baht(a.median, rent)})
      {i < arr.length - 1 ? ", " : "."}
    </span>
  ));

/** International schools by the name listings use for them, with where they are. */
const SCHOOLS: { name: string; where: string; re: RegExp }[] = [
  { name: "British International School (BISP)", where: "Koh Kaew", re: /british international|\bbisp?\b/ },
  { name: "UWC Thailand", where: "Thalang", re: /\buwc\b/ },
  { name: "HeadStart International School", where: "Kathu & Cherng Talay", re: /head ?start/ },
  { name: "Kajonkiet International School", where: "Kathu & Thalang", re: /kajonkiet|\bkis\b/ },
];

const lower = (p: Property) =>
  `${p.title} ${p.description ?? ""} ${(p.features ?? []).join(" ")}`.toLowerCase();

const listingLinks = (ps: Property[], rent: boolean, limit = 8) =>
  ps.slice(0, limit).map((p, i, arr) => (
    <span key={p.slug}>
      <A href={`/properties/${p.slug}`}>
        {p.reference ?? p.title} ({Number(p.bedrooms) || "?"}-bed, {baht(Number(p.price), rent)})
      </A>
      {i < arr.length - 1 ? ", " : "."}
    </span>
  ));

/** Move-in terms shared by the long-lease guides. Matches RENT_FAQS in faq.ts. */
const LEASE_TERMS = (
  <p>
    How a long lease works here: the rent quoted is for a 12-month contract; you pay
    two months&apos; rent as a refundable deposit plus the first month up front; our
    commission is paid by the landlord, not by you. On most villa contracts the
    landlord keeps the pool and garden serviced, while electricity, water and internet
    are yours. Read{" "}
    <A href="/blog/before-you-sign-a-lease-in-phuket">before you sign a lease in Phuket</A>.
  </p>
);

const NEW_GUIDES: Record<string, Guide> = {
  "/rent/near-international-schools": {
    title: (s) =>
      `Homes for Rent Near International Schools in Phuket: ${s.n} Houses, Villas & Condos`,
    description: (s) =>
      `${s.n} long-term rentals near BISP, UWC, HeadStart and Kajonkiet: ${baht(s.min, true)} to ${baht(s.max, true)} a month, mostly in Koh Kaew, Thalang and Kathu.`,
    kicker: "Family renter's guide",
    heading: "Renting near an international school in Phuket",
    body: (s, _r, ps) => {
      const groups = SCHOOLS.map((sc) => {
        const list = ps.filter((p) => sc.re.test(lower(p)));
        return { ...sc, list, median: median(prices(list)) };
      }).filter((g) => g.list.length > 0);
      return (
        <>
          <p>
            These <strong>{s.n} rentals</strong> say in the listing which international
            school is nearby, from {baht(s.min, true)} to {baht(s.max, true)} a month
            (median {baht(s.median, true)}). By size: {bedsLine(s, true)}.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            {groups.map((g) => (
              <li key={g.name}>
                <strong>{g.name}</strong>, {g.where}: {g.list.length}{" "}
                {g.list.length === 1 ? "home" : "homes"}, median {baht(g.median, true)} a
                month
              </li>
            ))}
          </ul>
          <p>Where they are: {areaLine(s, true)}</p>
          <p>
            The morning school run decides more than the house does. Koh Kaew estates sit
            next to BISP, Thalang villas suit UWC, and Kathu and Phuket Town condos are
            close to HeadStart and Kajonkiet. Most families sign in May to July, before the
            August term, and that is when the good houses near BISP go first. For bigger
            houses anywhere on the island, see{" "}
            <A href="/rent/family-homes">family homes with 3+ bedrooms</A>.
          </p>
          {LEASE_TERMS}
        </>
      );
    },
    faqs: (s, _r, ps) => [
      ...SCHOOLS.map((sc) => ({ sc, list: ps.filter((p) => sc.re.test(lower(p))) }))
        .filter((x) => x.list.length > 0)
        .slice(0, 3)
        .map(({ sc, list }) => ({
          q: `Which rentals are near ${sc.name}?`,
          a: <>{list.length} on our current list: {listingLinks(list, true)}</>,
        })),
      {
        q: "How much does a family house near an international school cost to rent?",
        a: `On our list, ${s.byBeds
          .filter((b) => b.beds >= 3)
          .map((b) => `${b.beds} bedrooms ${baht(b.from, true)} to ${baht(b.to, true)} a month (${b.count})`)
          .join("; ") || `from ${baht(s.min, true)} a month`}.`,
      },
      {
        q: "When should we start looking before the school year?",
        a: "Two to three months before you arrive. Owners rarely hold a house for longer than a few weeks, but starting early lets you see what comes up near your school and decide quickly when the right one appears.",
      },
    ],
    ask: "Hi Islander Home, we're looking for a long-term rental near an international school in Phuket.",
  },

  "/rent/family-homes": {
    title: (s) => `Long-Term House Rentals in Phuket: ${s.n} Family Homes with 3+ Bedrooms`,
    description: (s) =>
      `${s.n} houses and pool villas for long-term rent in Phuket with three or more bedrooms: ${baht(s.min, true)} to ${baht(s.max, true)} a month on a 12-month lease.`,
    kicker: "Long-term renter's guide",
    heading: "Renting a family home in Phuket long-term",
    body: (s) => (
      <>
        <p>
          We have <strong>{s.n} houses and villas</strong> with three or more bedrooms
          for long-term rent, from {baht(s.min, true)} to {baht(s.max, true)} a month
          (median {baht(s.median, true)}). {s.pools} have a pool. By size:{" "}
          {bedsLine(s, true)}.
        </p>
        <p>Where they are: {areaLine(s, true, 8)}</p>
        <p>
          Families with children at school mostly choose Koh Kaew, Thalang and Kathu for the
          school run (see <A href="/rent/near-international-schools">rentals near international schools</A>).
          Chalong and Rawai give more house for the money and are close to the southern
          beaches. Bang Tao costs the most, for the beach and the Laguna. Compare{" "}
          <A href="/blog/phuket-rent-by-area-2026">Phuket rent by area</A>.
        </p>
        {LEASE_TERMS}
      </>
    ),
    faqs: (s) => {
      const three = s.byBeds.find((b) => b.beds === 3);
      const four = s.byBeds.find((b) => b.beds === 4);
      return [
        {
          q: "How much is it to rent a 3 or 4 bedroom house in Phuket long-term?",
          a: `On our current list: ${[three && `3 bedrooms ${baht(three.from, true)} to ${baht(three.to, true)} a month (${three.count} homes)`, four && `4 bedrooms ${baht(four.from, true)} to ${baht(four.to, true)} (${four.count})`].filter(Boolean).join("; ")}. Rents are for a 12-month contract.`,
        },
        {
          q: "Which area of Phuket is cheapest for a family house?",
          a: `By median rent on our list: ${s.byArea
            .filter((a) => a.count >= 3)
            .sort((a, b) => a.median - b.median)
            .map((a) => `${a.name} ${baht(a.median, true)}`)
            .join(", ")}.`,
        },
        {
          q: "Can I rent a family house for more than one year?",
          a: "Yes. Contracts are written for 12 months and most owners are happy to renew, and a longer first term can be agreed at signing. Ask for the renewal rent to be written into the contract.",
        },
      ];
    },
    ask: "Hi Islander Home, we're looking for a family home to rent long-term in Phuket.",
  },

  "/buy/luxury-villas": {
    title: (s) => `Luxury Villas for Sale in Phuket: ${s.n} Pool Villas from ${baht(s.min, false)}`,
    description: (s) =>
      `${s.n} luxury pool villas for sale in Phuket, ${baht(s.min, false)} to ${baht(s.max, false)}, in Bang Tao, Laguna, Nai Harn, Rawai and more. Current asking prices.`,
    kicker: "Buyer's guide",
    heading: "Buying a luxury villa in Phuket",
    body: (s, _r, ps) => {
      const over = (m: number) => ps.filter((p) => Number(p.price) >= m * 1_000_000).length;
      const top = [...ps].sort((a, b) => Number(b.price) - Number(a.price));
      return (
        <>
          <p>
            We have <strong>{s.n} villas for sale at {baht(20_000_000, false)} and above</strong>,
            up to {baht(s.max, false)} (median {baht(s.median, false)}): {over(30)} above{" "}
            {baht(30_000_000, false)} and {over(50)} above {baht(50_000_000, false)}.{" "}
            {s.pools} have a private pool. By size: {bedsLine(s, false)}.
          </p>
          <p>
            Where they are:{" "}
            {s.byArea.map((a, i, arr) => (
              <span key={a.slug}>
                <A href={`/buy/${a.slug}/villas`}>{a.name}</A> {a.count} (median{" "}
                {baht(a.median, false)}){i < arr.length - 1 ? ", " : "."}
              </span>
            ))}{" "}
            Bang Tao and the Laguna side of Cherng Talay carry the island&apos;s best-known
            estates, close to the beach clubs and Laguna golf; Nai Harn and Rawai offer
            larger plots, hillside sea views and the quieter south.
          </p>
          <p>
            <strong>The most valuable on our list:</strong> {listingLinks(top, false, 8)}
          </p>
          <p>
            A foreigner cannot hold the land in their own name, so most villas at this level
            are bought on a registered lease, and some sellers also offer a Thai-company or
            freehold title (see <A href="/buy/freehold">freehold property</A> and{" "}
            <A href="/buy/sea-view">sea-view property</A>). The{" "}
            <A href="/blog/buying-property-in-phuket-guide-for-foreigners">
              foreign buyer&apos;s guide
            </A>{" "}
            covers title, taxes and due diligence. Viewings are private and arranged around
            your dates; we introduce an independent Thai lawyer before you commit.
          </p>
        </>
      );
    },
    faqs: (s, _r, ps) => {
      const five = ps.filter((p) => Number(p.bedrooms) >= 5);
      return [
        {
          q: "How much does a luxury villa in Phuket cost?",
          a: `On our current list, ${baht(s.min, false)} to ${baht(s.max, false)}, median ${baht(s.median, false)}. ${s.byBeds
            .map((b) => `${b.beds}-bedroom ${baht(b.from, false)} to ${baht(b.to, false)} (${b.count})`)
            .join("; ")}.`,
        },
        {
          q: "Where are the luxury villas in Phuket?",
          a: `On our list: ${s.byArea.map((a) => `${a.name} ${a.count} (median ${baht(a.median, false)})`).join(", ")}.`,
        },
        ...(five.length
          ? [
              {
                q: "Do you have villas with 5 or more bedrooms?",
                a: <>Yes, {five.length} right now: {listingLinks(five, false, 10)}</>,
              },
            ]
          : []),
        {
          q: "Can I view a luxury villa privately?",
          a: "Yes. Send us your dates and shortlist on WhatsApp and we arrange private viewings with the owner or developer, including video walk-throughs if you are not yet in Phuket.",
        },
      ];
    },
    ask: "Hi Islander Home, I'm looking for a luxury villa to buy in Phuket.",
  },

  "/buy/sea-view": {
    title: (s) => `Sea-View Property for Sale in Phuket: ${s.n} Villas & Condos with a View`,
    description: (s) =>
      `${s.n} Phuket villas and condos for sale with a sea view, ${baht(s.min, false)} to ${baht(s.max, false)}. Current asking prices in Rawai, Bang Tao, Kata and more.`,
    kicker: "Buyer's guide",
    heading: "Buying a home with a sea view in Phuket",
    body: (s, _r, ps) => {
      const sorted = [...ps].sort((a, b) => Number(b.price) - Number(a.price));
      return (
        <>
          <p>
            These <strong>{s.n} properties</strong> say in the listing that they look out to
            sea, from {baht(s.min, false)} to {baht(s.max, false)} (median{" "}
            {baht(s.median, false)}). By size: {bedsLine(s, false)}.
          </p>
          <p>
            Where they are:{" "}
            {s.byArea.map((a, i, arr) => (
              <span key={a.slug}>
                <A href={`/buy/${a.slug}`}>{a.name}</A> {a.count}
                {i < arr.length - 1 ? ", " : "."}
              </span>
            ))}
          </p>
          <p>
            <strong>On the list:</strong> {listingLinks(sorted, false, 14)}
          </p>
          <p>
            A view is only as good as what can be built in front of it. Ask which way the
            view faces, whether the land below is protected or already built on, and see it at
            the time of day you will use it. More villas at the top of the market are in{" "}
            <A href="/buy/luxury-villas">luxury villas for sale</A>.
          </p>
        </>
      );
    },
    faqs: (s, _r, ps) => {
      const condos = ps.filter((p) => /condo|apartment/i.test(p.property_type ?? ""));
      return [
        {
          q: "How much is a sea-view property in Phuket?",
          a: `On our current list, ${baht(s.min, false)} to ${baht(s.max, false)}, median ${baht(s.median, false)}.`,
        },
        ...(condos.length
          ? [
              {
                q: "Can a foreigner buy a sea-view condo freehold?",
                a: (
                  <>
                    Yes, in your own name within the building&apos;s 49% foreign quota. Sea-view
                    condos on our list: {listingLinks(condos, false, 8)}
                  </>
                ),
              },
            ]
          : []),
        {
          q: "Can the sea view be built out later?",
          a: "It can, unless the land in front is protected or already developed. Your lawyer can check zoning and the title of the plots below before you buy.",
        },
      ];
    },
    ask: "Hi Islander Home, I'm looking for a sea-view property to buy in Phuket.",
  },

  "/buy/freehold": {
    title: (s) => `Freehold Property for Sale in Phuket: ${s.n} Villas, Houses & Condos`,
    description: (s) =>
      `${s.n} Phuket properties offered with a freehold title: foreign-quota condos and chanote villas, ${baht(s.min, false)} to ${baht(s.max, false)}. Who can own what, explained.`,
    kicker: "Buyer's guide",
    heading: "Buying freehold in Phuket",
    body: (s, _r, ps) => {
      const condos = ps.filter((p) => /condo|apartment/i.test(p.property_type ?? ""));
      const homes = ps.filter((p) => !/condo|apartment/i.test(p.property_type ?? ""));
      const cp = prices(condos);
      const hp = prices(homes);
      return (
        <>
          <p>
            These <strong>{s.n} properties</strong> are offered with a freehold title, from{" "}
            {baht(s.min, false)} to {baht(s.max, false)}: {homes.length} villas and houses
            {hp.length ? ` (${baht(hp[0], false)} to ${baht(hp[hp.length - 1], false)})` : ""} and{" "}
            {condos.length} {condos.length === 1 ? "condo" : "condos"}
            {cp.length ? ` (${baht(cp[0], false)} to ${baht(cp[cp.length - 1], false)})` : ""}.
          </p>
          <p>
            <strong>Who can own it matters more than the word &ldquo;freehold&rdquo;.</strong>{" "}
            A foreigner can own a condo freehold in their own name, as long as the building
            stays within its 49% foreign quota and the money comes from abroad. Land is
            different: a foreigner cannot hold a land title, so a freehold villa is bought in a
            Thai spouse&apos;s name or by a genuine Thai company, or the buyer takes a registered
            lease instead (often offered on the same villa). Company structures that rely on
            nominee shareholders are illegal and are being actively investigated.
          </p>
          <p>
            Where they are:{" "}
            {s.byArea.map((a, i, arr) => (
              <span key={a.slug}>
                <A href={`/buy/${a.slug}`}>{a.name}</A> {a.count}
                {i < arr.length - 1 ? ", " : "."}
              </span>
            ))}{" "}
            The{" "}
            <A href="/blog/buying-property-in-phuket-guide-for-foreigners">
              foreign buyer&apos;s guide
            </A>{" "}
            covers title types, transfer costs and due diligence; we introduce an independent
            Thai lawyer before you commit.
          </p>
        </>
      );
    },
    faqs: (s, _r, ps) => {
      const condos = ps.filter((p) => /condo|apartment/i.test(p.property_type ?? ""));
      return [
        {
          q: "Can a foreigner buy freehold property in Phuket?",
          a: (
            <>
              Yes, a condominium unit, in your own name, within the building&apos;s 49%
              foreign quota.
              {condos.length > 0 && <> On our list: {listingLinks(condos, false, 6)}</>} Land
              and villas cannot be held freehold by a foreigner personally.
            </>
          ),
        },
        {
          q: "What is a chanote?",
          a: "The full freehold land title deed in Thailand, with the plot surveyed and marked on the ground. It is the strongest title and the one to look for; other documents give weaker rights. Your lawyer checks it at the Land Office before you pay a deposit.",
        },
        {
          q: "Is freehold or leasehold better for a villa?",
          a: (
            <>
              For a foreign buyer, a registered lease in your own name is usually the
              straightforward choice; freehold land needs a Thai owner. Many sellers here offer
              both. Compare the options in{" "}
              <A href="/buy/villas">villas for sale in Phuket</A> and ask your lawyer which
              suits you.
            </>
          ),
        },
        {
          q: "How much does freehold property cost in Phuket?",
          a: `On our current list, ${baht(s.min, false)} to ${baht(s.max, false)}, median ${baht(s.median, false)}.`,
        },
      ];
    },
    ask: "Hi Islander Home, I'm interested in freehold property for sale in Phuket.",
  },
};

const GUIDES: Record<string, Guide> = {
  ...NEW_GUIDES,
  "/rent/monthly": {
    title: (s) => `Monthly & Short-Term Rentals in Phuket: ${s.n} Condos, Houses & Villas`,
    description: (s) =>
      `${s.n} Phuket rentals offering monthly, short-term or 1–6 month leases — ${baht(s.min, true)} to ${baht(s.max, true)} a month in Bang Tao, Phuket Town, Kathu, Rawai and more.`,
    kicker: "Renter's guide",
    heading: "Renting in Phuket by the month",
    body: (s) => (
      <>
        <p>
          Most Phuket owners want a 12-month lease. These <strong>{s.n} rentals</strong>{" "}
          say in the listing that they also take monthly, short-term or 1–6 month
          stays, from {baht(s.min, true)} to {baht(s.max, true)} a month (median{" "}
          {baht(s.median, true)}). By size: {bedsLine(s, true)}.
        </p>
        <p>Where they are: {areaLine(s, true)}</p>
        <p>
          A short stay usually costs more per month than the same home on a 12-month
          lease, and many owners charge more in high season (roughly December to
          March) — each listing shows the owner&apos;s own terms. Electricity is often
          billed on top. Read{" "}
          <A href="/blog/before-you-sign-a-lease-in-phuket">before you sign a lease in Phuket</A>{" "}
          and <A href="/blog/phuket-rent-by-area-2026">Phuket rent by area</A>.
        </p>
      </>
    ),
    faqs: (s) => [
      {
        q: "Can I rent a condo or house in Phuket for one month?",
        a: `Yes — ${s.n} of our available rentals say they accept monthly or short-term stays, from ${baht(s.min, true)} a month. Most other homes are let on 12-month leases only.`,
      },
      {
        q: "Where are the monthly rentals in Phuket?",
        a: `On our current list: ${s.byArea.map((a) => `${a.name} ${a.count}`).join(", ")}.`,
      },
      {
        q: "Is a monthly rental more expensive than a yearly lease?",
        a: "Usually, yes. Owners who take both often list a lower rate for 12 months and a higher one for shorter stays, and raise short-stay prices in high season. The rental terms on each listing show the exact figures.",
      },
    ],
    ask: "Hi Islander Home, I'm looking for a monthly / short-term rental in Phuket.",
  },

  "/rent/pet-friendly": {
    title: (s) => `Pet-Friendly Rentals in Phuket: ${s.n} Houses, Villas & Condos That Accept Pets`,
    description: (s) =>
      `${s.n} Phuket rentals where the owner accepts pets — ${baht(s.min, true)} to ${baht(s.max, true)} a month in Koh Kaew, Chalong, Rawai, Bang Tao and more.`,
    kicker: "Renter's guide",
    heading: "Renting in Phuket with a pet",
    body: (s) => (
      <>
        <p>
          These <strong>{s.n} rentals</strong> are from owners who accept pets, from {baht(s.min, true)} to {baht(s.max, true)} a month
          (median {baht(s.median, true)}). By size: {bedsLine(s, true)}.
        </p>
        <p>Where they are: {areaLine(s, true)}</p>
        <p>
          Houses with a garden are the easiest; in condos the building&apos;s own rules
          apply on top of the owner&apos;s, and some only take cats or small pets. Some
          owners ask for an extra, refundable pet deposit. Tell us your pet&apos;s type and
          size when you enquire. More in{" "}
          <A href="/blog/pet-friendly-rentals-in-phuket">pet-friendly rentals in Phuket</A>.
        </p>
      </>
    ),
    faqs: (s) => [
      {
        q: "Can I rent a house in Phuket with a dog?",
        a: `Yes — ${s.n} of our available rentals accept pets, mostly houses and villas. Large dogs are agreed case by case, so mention size and breed in your first message.`,
      },
      {
        q: "Where are the pet-friendly rentals in Phuket?",
        a: `On our current list: ${s.byArea.map((a) => `${a.name} ${a.count}`).join(", ")}.`,
      },
      {
        q: "Do pet-friendly rentals cost more?",
        a: "Usually the rent is the same, but some owners ask for an extra refundable pet deposit or charge a little more for a pet. Each listing shows the owner's terms.",
      },
    ],
    ask: "Hi Islander Home, I'm looking for a pet-friendly rental in Phuket.",
  },

  "/buy/rawai/villas": villaSaleGuide({
    area: "Rawai",
    alsoCalled: "Nai Harn & Saiyuan",
    intro: (
      <p>
        Rawai is the southern tip of Phuket — Rawai and Nai Harn beaches, the Nai Harn
        lake, and a large year-round expat community with its own cafés, gyms, seafood
        market and international services. Most villas for sale sit inland in the
        Saiyuan and Nai Harn estates, a few minutes from the beaches. If you are
        comparing it with the west coast, read{" "}
        <A href="/blog/bang-tao-vs-rawai-where-to-live-phuket">Bang Tao vs Rawai</A>.
      </p>
    ),
    ask: "Hi Islander Home, I'm looking for a villa to buy in Rawai / Nai Harn.",
  }),

  "/buy/chalong/villas": villaSaleGuide({
    area: "Chalong",
    alsoCalled: "Chalong Bay",
    intro: (
      <p>
        Chalong sits in the middle of the south, around Chalong Bay and the pier for the
        southern islands, below the Big Buddha hill. It is a practical base — Rawai, Nai
        Harn and Kata on one side, Phuket Town on the other. Families looking at
        schools should also read{" "}
        <A href="/blog/renting-near-international-schools-in-phuket">
          living near international schools
        </A>{" "}
        and the <A href="/blog/chalong-phuket-area-guide-rent-and-buy">Chalong area guide</A>.
      </p>
    ),
    ask: "Hi Islander Home, I'm looking for a villa to buy in Chalong.",
  }),

  "/buy/thalang": areaSaleGuide({
    area: "Thalang",
    slug: "thalang",
    intro: (
      <p>
        Thalang is the north of the island — from Pa Khlok and Ao Po on the quiet east
        coast to Nai Yang and Mai Khao by the airport, with UWC Thailand in between. It
        has bigger plots and more green space than the busier south, and a short drive to
        the airport, Laguna and the west-coast beaches. More in the{" "}
        <A href="/blog/thalang-phuket-area-guide-rent-and-buy">Thalang area guide</A>.
      </p>
    ),
    ask: "Hi Islander Home, I'm looking for property to buy in Thalang / north Phuket.",
  }),

  "/buy/chalong": areaSaleGuide({
    area: "Chalong",
    slug: "chalong",
    intro: (
      <p>
        Chalong sits in the middle of the south, around Chalong Bay and the pier for the
        southern islands, below the Big Buddha hill. It is a practical base — Rawai, Nai
        Harn and Kata on one side, Phuket Town on the other. More in the{" "}
        <A href="/blog/chalong-phuket-area-guide-rent-and-buy">Chalong area guide</A>.
      </p>
    ),
    ask: "Hi Islander Home, I'm looking for property to buy in Chalong.",
  }),

  "/buy/thalang/villas": villaSaleGuide({
    area: "Thalang",
    alsoCalled: "Pa Khlok & Mai Khao",
    intro: (
      <p>
        Thalang is the north of the island — from Pa Khlok and Ao Po on the quiet east
        coast to Mai Khao by the airport — with bigger plots and more green space
        than the busier south. Buyers come here for space and value, and for the short
        drive to the airport, Laguna and the west-coast beaches. More in the{" "}
        <A href="/blog/thalang-phuket-area-guide-rent-and-buy">Thalang area guide</A>.
      </p>
    ),
    ask: "Hi Islander Home, I'm looking for a villa to buy in Thalang / north Phuket.",
  }),


  "/buy/bang-tao/villas": {
    title: () => "Bang Tao Villas for Sale: Luxury Pool Villas near Laguna & Cherngtalay",
    description: (s) =>
      `${s.n} villas for sale in Bang Tao, Phuket — ${baht(s.min, false)} to ${baht(s.max, false)}. Pool villas near Laguna, Cherngtalay, Pasak and Layan, 2 to 5 bedrooms.`,
    kicker: "Buyer's guide",
    heading: "Buying a villa in Bang Tao",
    body: (s) => (
      <>
        <p>
          Bang Tao is the long bay on Phuket&apos;s west coast in Cherngtalay (Choeng
          Thale), home to the Laguna Phuket resort complex and a 6 km beach. Most villas
          for sale sit a few minutes inland of the sand — around Laguna, Cherngtalay
          village, Pasak and up towards Layan — so &ldquo;Bang Tao&rdquo;,
          &ldquo;Laguna&rdquo; and &ldquo;Cherngtalay&rdquo; in a listing usually mean
          the same stretch of coast.
        </p>
        <p>
          We have <strong>{s.n} villas for sale in Bang Tao</strong> right now, from{" "}
          {baht(s.min, false)} to {baht(s.max, false)}; the middle of the list is about{" "}
          {baht(s.median, false)}. {s.pools} of them have a private pool. By size:{" "}
          {bedsLine(s, false)}.
        </p>
        <p>
          Foreigners cannot hold land in their own name in Thailand, so a villa is
          normally bought on a registered lease — the law caps each term at 30 years —
          while a condominium can be owned freehold within the 49% foreign quota. When a
          villa is advertised as &ldquo;freehold&rdquo;, ask whose name the land title
          will be in. Our{" "}
          <A href="/blog/buying-property-in-phuket-guide-for-foreigners">
            guide to buying property in Phuket as a foreigner
          </A>{" "}
          covers leasehold, freehold, taxes and the checks to run, and{" "}
          <A href="/blog/phuket-rental-yield-by-area">rental yield by area</A> shows what
          a villa earns if you let it when you are away.
        </p>
      </>
    ),
    faqs: (s, _r, ps) => {
      const four = s.byBeds.find((b) => b.beds === 4);
      return [
        {
          q: "How much does a villa in Bang Tao cost?",
          a: `On our current list, ${baht(s.min, false)} to ${baht(s.max, false)}, with a median around ${baht(s.median, false)}. ${s.byBeds.map((b) => `${b.beds}-bedroom villas start from ${baht(b.from, false)}`).join("; ")}.`,
        },
        ...(four
          ? [
              {
                q: "Do you have 4-bedroom villas for sale in Bang Tao and Laguna?",
                a: (
                  <>
                    Yes — {four.count} right now, {baht(four.from, false)} to{" "}
                    {baht(four.to, false)}:{" "}
                    {ps
                      .filter((p) => Number(p.bedrooms) === 4)
                      .slice(0, 12)
                      .map((p, i, arr) => (
                        <span key={p.slug}>
                          <A href={`/properties/${p.slug}`}>
                            {p.reference ?? p.title} ({baht(Number(p.price), false)})
                          </A>
                          {i < arr.length - 1 ? ", " : "."}
                        </span>
                      ))}
                  </>
                ),
              },
            ]
          : []),
        {
          q: "Can a foreigner buy a villa in Bang Tao?",
          a: (
            <>
              Not the land in their own name. Villas are bought on a registered lease (up
              to 30 years per term), and Thai-company structures with nominee shareholders
              are now being actively investigated. The{" "}
              <A href="/blog/buying-property-in-phuket-guide-for-foreigners">
                foreign buyer&apos;s guide
              </A>{" "}
              explains each route; we introduce an independent Thai lawyer before you
              commit.
            </>
          ),
        },
        {
          q: "Is Bang Tao the same as Laguna and Cherngtalay?",
          a: "Laguna Phuket is the resort complex inside Bang Tao bay; Cherngtalay (Choeng Thale) is the subdistrict the bay sits in. Listings use all three names for the same area.",
        },
      ];
    },
    ask: "Hi Islander Home, I'm looking for a villa to buy in Bang Tao / Laguna.",
  },

  "/buy/villas": {
    title: (s) => `Villas for Sale in Phuket: ${s.n} Pool Villas, 2 to 5 Bedrooms`,
    description: (s) =>
      `${s.n} villas for sale in Phuket from ${baht(s.min, false)} — 3 and 4 bedroom pool villas in Rawai, Bang Tao, Thalang, Chalong and more. Current asking prices.`,
    kicker: "Buyer's guide",
    heading: "Buying a pool villa in Phuket",
    body: (s, _r, ps) => (
      <>
        <p>
          We have <strong>{s.n} villas for sale in Phuket</strong>, from{" "}
          {baht(s.min, false)} to {baht(s.max, false)} (median {baht(s.median, false)}).{" "}
          {s.pools} of them have a private pool. By size: {bedsLine(s, false)}.
        </p>
        <p>
          Where they are:{" "}
          {s.byArea.slice(0, 5).map((a, i, arr) => (
            <span key={a.slug}>
              <A href={`/buy/${a.slug}/villas`}>{a.name}</A> {a.count} (median{" "}
              {baht(a.median, false)}){i < arr.length - 1 ? ", " : "."}
            </span>
          ))}{" "}
          For a side-by-side of the areas, see{" "}
          <A href="/blog/best-areas-to-buy-property-in-phuket">
            the best areas to buy property in Phuket
          </A>{" "}
          and <A href="/blog/phuket-property-prices-2026">Phuket property prices in 2026</A>.
        </p>
        <p>
          A foreigner cannot own Thai land outright, so villas are usually bought on a
          registered lease of up to 30 years per term. The{" "}
          <A href="/blog/buying-property-in-phuket-guide-for-foreigners">
            foreign buyer&apos;s guide
          </A>{" "}
          covers leasehold, freehold, taxes and due diligence, and{" "}
          <A href="/buy/freehold">freehold property for sale</A> lists the villas and condos
          offered with a freehold title.
        </p>
        {(() => {
          const four = ps
            .filter((p) => Number(p.bedrooms) === 4)
            .sort((x, y) => Number(x.price) - Number(y.price));
          return four.length > 0 ? (
            <p>
              <strong>4-bedroom villas for sale ({four.length}):</strong>{" "}
              {listingLinks(four, false, 12)}
            </p>
          ) : null;
        })()}
      </>
    ),
    faqs: (s) => {
      const four = s.byBeds.find((b) => b.beds === 4);
      const three = s.byBeds.find((b) => b.beds === 3);
      return [
        ...(four
          ? [
              {
                q: "How much is a 4-bedroom villa for sale in Phuket?",
                a: `We have ${four.count} four-bedroom villas for sale, ${baht(four.from, false)} to ${baht(four.to, false)}.${three ? ` Three-bedroom villas run ${baht(three.from, false)} to ${baht(three.to, false)} (${three.count} listed).` : ""}`,
              },
            ]
          : []),
        {
          q: "Which area of Phuket is best for buying a villa?",
          a: (
            <>
              It depends on budget and use. On our list,{" "}
              {s.byArea
                .filter((a) => a.count >= 3)
                .sort((a, b) => a.median - b.median)
                .map((a) => `${a.name} (median ${baht(a.median, false)})`)
                .join(", ")}
              . If rental income matters, compare{" "}
              <A href="/blog/phuket-rental-yield-by-area">rental yield by area</A>.
            </>
          ),
        },
        {
          q: "Can I buy a villa in Phuket as a foreigner?",
          a: (
            <>
              Not the land in your own name; villas are bought on a registered lease, or a
              condo can be owned freehold within the 49% foreign quota. Details in the{" "}
              <A href="/blog/buying-property-in-phuket-guide-for-foreigners">
                foreign buyer&apos;s guide
              </A>
              .
            </>
          ),
        },
      ];
    },
    ask: "Hi Islander Home, I'm looking for a pool villa to buy in Phuket.",
  },

  "/rent/bang-tao/villas": {
    title: () => "Bang Tao Villas for Rent: Long-Term Pool Villa Rentals, Laguna & Cherngtalay",
    description: (s) =>
      `${s.n} villas for rent in Bang Tao, Phuket now — ${baht(s.min, true)} to ${baht(s.max, true)} a month. Long-term pool villa rentals near Laguna and Cherngtalay.`,
    kicker: "Renter's guide",
    heading: "Renting a villa in Bang Tao",
    body: (s) => (
      <>
        <p>
          <strong>{s.n} villas are available to rent in Bang Tao</strong> right now, from{" "}
          {baht(s.min, true)} to {baht(s.max, true)} a month (median{" "}
          {baht(s.median, true)}); {s.pools} have a private pool. By size:{" "}
          {bedsLine(s, true)}. Villas here let quickly — the recently rented list below
          shows what went and at what rent.
        </p>
        <p>
          Bang Tao is the west-coast bay around Laguna Phuket and Cherngtalay: the
          beach clubs, Boat Avenue and Porto de Phuket for dining, and a short drive to
          Layan and Surin. Families usually look here and in Koh Kaew for school runs —
          see <A href="/blog/renting-near-international-schools-in-phuket">renting near
          international schools</A>.
        </p>
        <p>
          Long-term villa leases are normally 12 months, with a two-month deposit and
          the first month&apos;s rent up front. Read{" "}
          <A href="/blog/before-you-sign-a-lease-in-phuket">before you sign a lease in Phuket</A>{" "}
          and <A href="/blog/phuket-villa-rental-prices-2026">villa rental prices in 2026</A>{" "}
          before you commit.
        </p>
      </>
    ),
    faqs: (s) => [
      {
        q: "How much does it cost to rent a villa in Bang Tao?",
        a: `On our current list, ${baht(s.min, true)} to ${baht(s.max, true)} a month, median ${baht(s.median, true)}. ${s.byBeds.map((b) => `${b.beds}-bedroom from ${baht(b.from, true)}`).join("; ")}.`,
      },
      {
        q: "What is the minimum lease for a villa in Bang Tao?",
        a: "Most owners let for 12 months. Shorter stays are sometimes possible at a higher monthly rate — ask us and we will check with the owner.",
      },
      {
        q: "Are there pet-friendly villas for rent in Bang Tao?",
        a: (
          <>
            A few owners accept pets; it is agreed villa by villa. See{" "}
            <A href="/blog/pet-friendly-rentals-in-phuket">pet-friendly rentals in Phuket</A>{" "}
            or message us with your pet&apos;s size.
          </>
        ),
      },
    ],
    ask: "Hi Islander Home, I'm looking for a villa to rent long-term in Bang Tao.",
  },

  "/rent/condos": {
    title: (s) => `Condos for Rent in Phuket: ${s.n} Long-Term Condo Rentals from ${baht(s.min, true)}/mo`,
    description: (s) =>
      `${s.n} condos for rent in Phuket — ${baht(s.min, true)} to ${baht(s.max, true)} a month, mostly furnished 1 and 2 bedroom units in Phuket Town, Kathu, Bang Tao and more.`,
    kicker: "Renter's guide",
    heading: "Renting a condo in Phuket",
    body: (s) => (
      <>
        <p>
          <strong>{s.n} condos are available to rent in Phuket</strong>, from{" "}
          {baht(s.min, true)} to {baht(s.max, true)} a month (median{" "}
          {baht(s.median, true)}). By size: {bedsLine(s, true)}.
        </p>
        <p>
          Where they are:{" "}
          {s.byArea.slice(0, 6).map((a, i, arr) => (
            <span key={a.slug}>
              <A href={`/rent/${a.slug}/condos`}>{a.name}</A> {a.count} (median{" "}
              {baht(a.median, true)}){i < arr.length - 1 ? ", " : "."}
            </span>
          ))}{" "}
          <A href="/blog/renting-a-condo-in-phuket-by-budget">Renting a condo by budget</A>{" "}
          shows what each price level gets you, and{" "}
          <A href="/blog/phuket-rent-by-area-2026">Phuket rent by area</A> compares the
          neighbourhoods.
        </p>
        <p>
          Leases are normally 12 months with a two-month deposit and the first
          month&apos;s rent up front; check how electricity and water are billed before
          you sign — <A href="/blog/before-you-sign-a-lease-in-phuket">the lease checklist</A>{" "}
          covers it.
        </p>
      </>
    ),
    faqs: (s) => {
      const cheapest = s.byArea.filter((a) => a.count >= 3).sort((a, b) => a.median - b.median);
      return [
        {
          q: "How much is a condo for rent in Phuket?",
          a: `On our current list, ${baht(s.min, true)} to ${baht(s.max, true)} a month, median ${baht(s.median, true)}. ${s.byBeds.map((b) => `${b.beds}-bedroom from ${baht(b.from, true)}`).join("; ")}.`,
        },
        ...(cheapest.length > 1
          ? [
              {
                q: "Where are the cheapest condos to rent in Phuket?",
                a: `By median rent on our list: ${cheapest.map((a) => `${a.name} ${baht(a.median, true)}`).join(", ")}.`,
              },
            ]
          : []),
        {
          q: "Can I rent a condo in Phuket for less than a year?",
          a: "Most owners want 12 months. Some accept six months at a higher rent — tell us your dates and we will ask.",
        },
      ];
    },
    ask: "Hi Islander Home, I'm looking for a condo to rent long-term in Phuket.",
  },
};

/* ───────────────────────── exports ───────────────────────── */

export function moneyPageMeta(path: string, properties: Property[]) {
  const g = GUIDES[path];
  if (!g || properties.length === 0) return null;
  const s = stats(properties);
  return { title: { absolute: g.title(s) }, description: g.description(s).slice(0, 160) };
}

export function MoneyPageGuide({
  path,
  properties,
  rent,
}: {
  path: string;
  properties: Property[];
  rent: boolean;
}) {
  const g = GUIDES[path];
  if (!g || properties.length === 0) return null;
  const s = stats(properties);
  const faqs = g.faqs(s, rent, properties);

  return (
    <section className="bg-ink py-16">
      <Container>
        <div className="max-w-3xl">
          <SectionHeading kicker={g.kicker} title={g.heading} />
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-paper/75 sm:text-base">
            {g.body(s, rent, properties)}
          </div>

          <h2 className="kicker mt-12 text-paper/80">Questions we get asked</h2>
          <div className="mt-4 divide-y divide-sand border-y border-sand">
            {faqs.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="cursor-pointer list-none text-paper/90 marker:hidden">
                  <h3 className="inline text-base">{f.q}</h3>
                </summary>
                <div className="mt-3 text-sm leading-relaxed text-paper/70">{f.a}</div>
              </details>
            ))}
          </div>

          <div data-cta="guide" className="mt-10">
            <a
              href={whatsappLink(g.ask)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 bg-[#25D366] px-6 text-xs font-semibold uppercase tracking-[0.14em] text-white"
            >
              Ask us on WhatsApp
            </a>
            <p className="mt-3 text-xs text-paper/45">
              Prices and availability are taken from the live listings on this page.
              General information, not legal advice.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

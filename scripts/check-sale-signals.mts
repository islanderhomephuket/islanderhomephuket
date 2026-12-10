/**
 * Run the sale-signal parser over every live listing and print what it found,
 * so a regex change can be checked against the real copy before it ships.
 *
 *   npx tsx scripts/check-sale-signals.mts
 */
import { readFileSync } from "node:fs";
import { saleSignals, isTenantedNow } from "../src/lib/sale-signals";
import type { Property } from "../src/lib/types";

const env: Record<string, string> = {};
for (const line of readFileSync("C:/Users/User/islander.env", "utf8").split(/\r?\n/)) {
  const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)$/.exec(line);
  if (m) env[m[1]] = m[2].trim();
}
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? env.SUPABASE_SERVICE_ROLE_KEY;

const rows: Property[] = [];
for (let from = 0; ; from += 1000) {
  const r = await fetch(
    `${URL_}/rest/v1/properties?select=*&order=created_at.desc&limit=1000&offset=${from}`,
    { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } },
  );
  const page = (await r.json()) as Property[];
  rows.push(...page);
  if (page.length < 1000) break;
}

const live = rows.filter((p) => p.status === "available" || p.status === "reserved");
const sale = live.filter((p) => p.listing_type === "sale" || p.listing_type === "both");
const withSig = sale.map((p) => ({ p, s: saleSignals(p) }));

const fmt = (n?: number) => (n == null ? "-" : n.toLocaleString("en-US"));
const show = (label: string, list: { p: Property; s: ReturnType<typeof saleSignals> }[], line: (x: { p: Property; s: NonNullable<ReturnType<typeof saleSignals>> }) => string) => {
  console.log(`\n=== ${label}: ${list.length} ===`);
  for (const x of list) console.log("  " + line(x as { p: Property; s: NonNullable<ReturnType<typeof saleSignals>> }));
};

show("PRICE REDUCED", withSig.filter((x) => x.s?.priceReducedFrom), ({ p, s }) =>
  `${p.slug} | ${fmt(s.priceReducedFrom)} -> ${fmt(p.price ?? undefined)} (-${Math.round((1 - (p.price ?? 0) / s.priceReducedFrom!) * 100)}%)`);

show("TENANTED (live today)", withSig.filter((x) => x.s && isTenantedNow({ ...x.p, signals: x.s })), ({ p, s }) =>
  `${p.slug} | until ${s.tenantedUntil ?? "not stated"} | income ${fmt(s.monthlyIncome)}`);

show("TENANTED but the stated date has passed", withSig.filter((x) => x.s?.tenanted && !isTenantedNow({ ...x.p, signals: x.s })), ({ p, s }) =>
  `${p.slug} | tenancy ended ${s.tenantedUntil}`);

const condos = withSig.filter((x) => /condo|apartment/i.test(x.p.property_type));
show("CONDO INVESTMENT candidates", condos.filter((x) => x.s?.monthlyIncome || x.s?.tenanted), ({ p, s }) =>
  `${p.slug} | ask ${fmt(p.price ?? undefined)} | income ${fmt(s.monthlyIncome)} | yield ${s.grossYield ?? "-"}%`);

show("BRAND NEW", withSig.filter((x) => x.s?.brandNew).slice(0, 10), ({ p }) => p.slug);
console.log(`  (…${withSig.filter((x) => x.s?.brandNew).length} in total)`);
show("SEA VIEW", withSig.filter((x) => x.s?.seaView).slice(0, 10), ({ p }) => p.slug);
console.log(`  (…${withSig.filter((x) => x.s?.seaView).length} in total)`);

console.log(`\nlive sale listings: ${sale.length}, condos for sale: ${condos.length}`);

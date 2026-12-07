/**
 * Keep a listing's status honest about the date in its description.
 *
 * The house rule, set 2026-12-07:
 *
 *   A listing that says "Available from <date>" is NOT rented. It stays on
 *   the live grid with the orange date on its cover photo — unless that date
 *   is more than three months out, which is too far ahead for anyone to take
 *   it now; then it sits with the let homes, still carrying the date.
 *
 * Run it before a deploy. Dates pass, so a listing crosses the three-month
 * line on its own and nobody notices by hand:
 *
 *   node scripts/availability-status.mjs            # report only
 *   node scripts/availability-status.mjs --fix      # apply
 *
 * It only ever moves a listing between "available" and "rented", and only
 * when the description names a future date. Sold, reserved and draft are
 * left alone, and so is anything on the sale side — "rented" is not a thing
 * a house for sale can be, so those are only reported.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseAvailability } from "../src/lib/availability.ts";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
/** The rental Page's skip list, kept in the poster repo next door. */
const EXCLUDED = "C:/Users/User/islander-home-poster/data/rental-excluded.json";
const MONTHS_AHEAD = 3;
/** More than this many changes at once means something else is wrong. */
const SANE_LIMIT = 30;

const fix = process.argv.includes("--fix");
const force = process.argv.includes("--force");

function env(file) {
  return Object.fromEntries(
    fs
      .readFileSync(file, "utf8")
      .split(/\r?\n/)
      .filter((l) => l.includes("=") && !l.startsWith("#"))
      .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
  );
}

const secrets = env("C:/Users/User/islander.env");
const URL_ = secrets.NEXT_PUBLIC_SUPABASE_URL;
const KEY = fix ? secrets.SUPABASE_SERVICE_ROLE_KEY : secrets.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const AUTH = { apikey: KEY, Authorization: `Bearer ${KEY}` };

/** PostgREST stops at 1000 rows without a Range header — page it. */
async function allProperties() {
  const out = [];
  for (let from = 0; ; from += 1000) {
    const r = await fetch(
      `${URL_}/rest/v1/properties?select=reference,slug,status,listing_type,description&order=reference`,
      { headers: { ...AUTH, Range: `${from}-${from + 999}` } },
    );
    if (!r.ok) throw new Error(`read failed: ${r.status} ${await r.text()}`);
    const page = await r.json();
    out.push(...page);
    if (page.length < 1000) break;
  }
  return out;
}

const now = new Date();
const cutoff = new Date(now);
cutoff.setMonth(cutoff.getMonth() + MONTHS_AHEAD);

const rows = await allProperties();
const changes = [];
const saleSide = [];

for (const p of rows) {
  if (p.status === "draft" || p.status === "sold" || p.status === "reserved") continue;
  const free = parseAvailability(p.description, now);
  if (!free) continue;
  const soon = new Date(`${free.date}T00:00:00Z`) <= cutoff;
  const want = soon ? "available" : "rented";
  if (p.status === want) continue;
  if (p.listing_type === "sale") {
    saleSide.push({ ...p, free });
    continue;
  }
  changes.push({ ...p, free, want });
}

console.log(`${rows.length} listings, cutoff ${cutoff.toISOString().slice(0, 10)} (${MONTHS_AHEAD} months out)`);
if (saleSide.length > 0) {
  console.log("\nfor sale, left alone — a sale listing is never 'rented':");
  saleSide.forEach((p) => console.log(`  ${p.reference}  free ${p.free.date}  status ${p.status}`));
}
if (changes.length === 0) {
  console.log("\nnothing to change.");
  process.exit(0);
}
console.log(`\n${changes.length} listing(s) out of step:`);
changes.forEach((c) =>
  console.log(`  ${c.reference.padEnd(10)} free ${c.free.date}  ${c.status} -> ${c.want}`),
);
if (!fix) {
  console.log("\nreport only. Re-run with --fix to apply.");
  process.exit(0);
}
if (changes.length > SANE_LIMIT && !force) {
  console.error(`\nrefusing: ${changes.length} changes is more than ${SANE_LIMIT}. Check the list, then --force.`);
  process.exit(1);
}

const stamp = new Date().toISOString();
for (const c of changes) {
  const r = await fetch(`${URL_}/rest/v1/properties?reference=eq.${encodeURIComponent(c.reference)}`, {
    method: "PATCH",
    headers: { ...AUTH, "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify({ status: c.want, updated_at: stamp }),
  });
  const body = await r.json();
  if (!r.ok) throw new Error(`patch ${c.reference} failed: ${r.status} ${JSON.stringify(body)}`);
  console.log(`  ${c.reference}: ${c.want}`);
}

/* The rental Page skips let homes; keep its list in step. */
const backup = `${EXCLUDED}.${stamp.slice(0, 10)}.bak`;
if (!fs.existsSync(backup)) fs.copyFileSync(EXCLUDED, backup);
const list = JSON.parse(fs.readFileSync(EXCLUDED, "utf8"));
if (!Array.isArray(list)) throw new Error("rental-excluded.json is not an array");
const set = new Set(list);
const added = [];
const removed = [];
for (const c of changes) {
  // Both spellings are in the file: "RW-151" and "RW151".
  const forms = [c.reference, c.reference.replace("-", "")];
  if (c.want === "rented") {
    if (!set.has(c.reference)) { set.add(c.reference); added.push(c.reference); }
  } else {
    forms.forEach((f) => { if (set.delete(f)) removed.push(f); });
  }
}
if (added.length > 0 || removed.length > 0) {
  fs.writeFileSync(EXCLUDED, JSON.stringify([...set], null, 2) + "\n");
  console.log(`\nrental-excluded.json: +${added.join(", ") || "none"}  -${removed.join(", ") || "none"}  (backup ${path.basename(backup)})`);
}

console.log("\nNotion Status must be set by hand for each of these, then: npm run deploy");

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { notifyNewLead } from "@/lib/notify";
import { AREAS } from "@/lib/constants";

/**
 * "Can't find what you're looking for?" — the brief, received.
 *
 * It lands in the same `leads` table as the enquiry form, with the five
 * answers composed into `message` and `source: "property-request"`. One inbox,
 * one Telegram alert, no schema change: the alternative was a second table
 * that nothing on the admin page would have read.
 */

function isEmail(v: unknown): v is string {
  return typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

const str = (v: unknown, max: number) =>
  typeof v === "string" && v.trim().length > 0 ? v.trim().slice(0, max) : "";

/** 2027-01-15 → 15 January 2027. Anything else is passed through as typed. */
function prettyDate(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = str(body.name, 120);
  const phone = str(body.phone, 60) || null;
  const email = str(body.email, 160);

  if (!name) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 422 });
  }
  // A WhatsApp number alone is enough: this market answers on WhatsApp, and
  // an email we insisted on was the last thing standing between a brief and
  // us. Six digits is the shortest thing that could be a phone number.
  const hasPhone = (phone ?? "").replace(/\D/g, "").length >= 6;
  if (email && !isEmail(email)) {
    return NextResponse.json(
      { error: "That email address doesn't look right." },
      { status: 422 },
    );
  }
  if (!hasPhone && !email) {
    return NextResponse.json(
      { error: "Please leave a WhatsApp number or an email so we can reply." },
      { status: 422 },
    );
  }

  const intent = body.intent === "buy" ? "buy" : "rent";
  const budget = str(body.budget, 80);
  const bedrooms = str(body.bedrooms, 4);
  // Free text is not accepted here: only one of the chips the form offers,
  // so a crafted payload cannot write its own line into the alert.
  const PURPOSE = {
    rent: ["Couple", "Family with kids", "Bringing a pet"],
    buy: ["Live in it", "Investment", "Holiday home"],
  } as const;
  const purposeRaw = str(body.purpose, 40);
  const purpose = (PURPOSE[intent] as readonly string[]).includes(purposeRaw)
    ? purposeRaw
    : "";
  const term = str(body.term, 60);
  const moveIn = str(body.move_in, 20);
  const notes = str(body.notes, 1500);
  // Only slugs we publish — the names are read back out of our own list, so a
  // crafted payload can't put arbitrary text in the alert.
  const areas = Array.isArray(body.areas)
    ? AREAS.filter((a) => (body.areas as unknown[]).includes(a.slug)).map(
        (a) => a.name,
      )
    : [];

  const lines = [
    `Looking to: ${intent === "buy" ? "Buy" : "Rent"}`,
    `Budget: ${budget || "not given"}`,
    `Areas: ${areas.length > 0 ? areas.join(", ") : "anywhere in Phuket"}`,
    `Bedrooms: ${bedrooms || "no preference"}`,
    `Move-in: ${moveIn ? prettyDate(moveIn) : "flexible"}`,
  ];
  if (intent === "rent") lines.push(`Length of stay: ${term || "not given"}`);
  if (purpose)
    lines.push(
      intent === "rent" ? `Who is coming: ${purpose}` : `Buying for: ${purpose}`,
    );
  if (notes) lines.push("", notes);

  const message = lines.join("\n");
  const source = str(body.source, 60) || "property-request";

  const alert = {
    name,
    email,
    phone,
    message,
    source,
    // Reads as the headline of the Telegram alert, in place of a listing title.
    heading: "🏠 <b>ลูกค้าให้เราคัดบ้านให้ (จากเว็บ)</b>",
  };

  const supabase = await createClient();

  if (!supabase) {
    console.info("[request:demo]", { name, email, intent });
    await notifyNewLead(alert);
    return NextResponse.json({ ok: true, demo: true }, { status: 201 });
  }

  const { error } = await supabase.from("leads").insert({
    name,
    // `leads.email` is NOT NULL (supabase/schema.sql) and nothing here can
    // run DDL, so "none given" is stored as the empty string. Everything that
    // reads a lead treats an empty email as absent.
    email,
    phone,
    message,
    source,
    status: "new",
  });

  if (error) {
    console.error("[request:error]", error.message);
    return NextResponse.json(
      { error: "We couldn't send your request. Please try WhatsApp instead." },
      { status: 500 },
    );
  }

  // Safe in the table already, so the alert is allowed to fail.
  await notifyNewLead(alert);

  return NextResponse.json({ ok: true }, { status: 201 });
}

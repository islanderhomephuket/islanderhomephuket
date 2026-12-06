import { NextResponse } from "next/server";
import { getPropertiesByIds, stripToCardFields } from "@/lib/data";

/**
 * The listings for a saved shortlist.
 *
 * The shortlist itself is in the visitor's browser; this turns its ids into
 * cards. POST rather than GET so a long shortlist can't outgrow a URL, and so
 * Next.js never tries to prerender it.
 *
 * Nothing is stored and nothing is logged: the ids arrive, the rows go back.
 */

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A shortlist, not the whole book — and it keeps the `in(...)` query small. */
const MAX_IDS = 100;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const ids = Array.isArray(body.ids)
    ? body.ids
        .filter((v): v is string => typeof v === "string" && UUID.test(v))
        .slice(0, MAX_IDS)
    : [];

  if (ids.length === 0) return NextResponse.json({ properties: [] });

  try {
    const properties = await getPropertiesByIds(ids);
    // The cards never read a description, and a shortlist of 100 would carry
    // ~40KB of prose nobody renders.
    return NextResponse.json({ properties: stripToCardFields(properties) });
  } catch (err) {
    console.error("[saved]", (err as Error).message);
    return NextResponse.json(
      { error: "We couldn't load your saved properties. Please try again." },
      { status: 503 },
    );
  }
}

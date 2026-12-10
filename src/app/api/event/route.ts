import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/server";

/**
 * One row per page event — see `lib/track.ts`. Table: `page_events`
 * (supabase/migrations/2026-12-10-page-events.sql). No IP, no user agent.
 */

const EVENTS = new Set(["view", "gallery_open", "gallery_photos_3", "enquiry_submit", "viewing_submit"]);

const str = (v: unknown, max: number) =>
  typeof v === "string" && v.length > 0 ? v.slice(0, max) : null;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const event = str(body.event, 30);
  const path = str(body.path, 300);
  if (!event || !EVENTS.has(event) || !path?.startsWith("/")) {
    return new NextResponse(null, { status: 422 });
  }
  const supabase = createPublicClient();
  if (!supabase) return new NextResponse(null, { status: 204 });
  const { error } = await supabase.from("page_events").insert({
    event,
    path,
    property_ref: str(body.property_ref, 60),
    source: str(body.source, 100),
    device: body.device === "mobile" ? "mobile" : "desktop",
  });
  if (error) console.error("[event]", error.message);
  return new NextResponse(null, { status: 204 });
}

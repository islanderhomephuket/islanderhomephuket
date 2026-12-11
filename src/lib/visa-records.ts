import { createAdminClient } from "./supabase/server";

/**
 * Confidential visa service records — internal operational notes.
 *
 * Everything here came from a service provider, not from a government
 * publication, and none of it may reach a public page. Two protections, not
 * one: the table has RLS enabled with no policy at all, so the anon key the
 * public site uses reads zero rows whoever asks; and the only reader is the
 * service-role client, which exists solely on the server, behind the admin
 * login.
 *
 * Nothing in `src/app/(site)` may import from this file. There is no public
 * route, loader or API handler that touches `visa_service_records`.
 */

export interface VisaServiceRecord {
  id: string;
  provider_name: string;
  provider_contact: string | null;
  membership_programme: string | null;
  /** YEARS. Never combine with membership_fee_thb in one phrase. */
  membership_duration_years: number | null;
  /** THB, one-time. Never combine with membership_duration_years. */
  membership_fee_thb: number | null;
  visa_fee_thb: number | null;
  government_fees_thb: number | null;
  service_fees_thb: number | null;
  processing_estimate: string | null;
  required_documents: string[] | null;
  applicable_property_types: string[] | null;
  eligibility_restrictions: string | null;
  last_verified_on: string | null;
  internal_comments: string | null;
  status: "draft" | "verified" | "expired";
  created_at: string;
  updated_at: string;
}

export type VisaRecordsResult =
  | { ok: true; records: VisaServiceRecord[] }
  | { ok: false; reason: "no-supabase" | "no-table"; message: string };

export async function getVisaServiceRecords(): Promise<VisaRecordsResult> {
  const supabase = createAdminClient();
  if (!supabase) {
    return {
      ok: false,
      reason: "no-supabase",
      message: "Supabase is not configured on this environment.",
    };
  }

  const { data, error } = await supabase
    .from("visa_service_records")
    .select("*")
    .order("last_verified_on", { ascending: false, nullsFirst: false });

  if (error) {
    return {
      ok: false,
      reason: "no-table",
      message: error.message,
    };
  }

  return { ok: true, records: (data ?? []) as VisaServiceRecord[] };
}

/** Over 90 days since the last check is stale on a subject that moves monthly. */
export const STALE_AFTER_DAYS = 90;

export function isStale(record: VisaServiceRecord, now = Date.now()): boolean {
  if (!record.last_verified_on) return true;
  const checked = new Date(`${record.last_verified_on}T00:00:00Z`).getTime();
  return now - checked > STALE_AFTER_DAYS * 24 * 60 * 60 * 1000;
}

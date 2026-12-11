"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ADMIN_COOKIE, makeToken, verifyPassword } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

type ActionState = { error?: string; ok?: boolean };

/* ─────────────── Auth ─────────────── */

export async function loginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const password = String(formData.get("password") ?? "");
  if (!verifyPassword(password)) {
    return { error: "Incorrect password. Please try again." };
  }
  const store = await cookies();
  store.set(ADMIN_COOKIE, makeToken(password), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
  redirect("/admin");
}

export async function logoutAction() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

/* ─────────────── Helpers ─────────────── */

function parseFeatures(raw: string): string[] {
  return raw
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseLines(raw: string): string[] {
  return raw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

/* ─────────────── Properties ─────────────── */

export async function savePropertyAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = createAdminClient();
  if (!supabase) {
    return {
      error:
        "Demo mode — connect Supabase (set SUPABASE_SERVICE_ROLE_KEY) to save changes.",
    };
  }

  const id = String(formData.get("id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return { error: "Title is required." };

  const slug =
    String(formData.get("slug") ?? "").trim() || slugify(title);
  const priceRaw = String(formData.get("price") ?? "").trim();

  const record = {
    slug,
    title,
    description: String(formData.get("description") ?? ""),
    listing_type: String(formData.get("listing_type") ?? "sale"),
    status: String(formData.get("status") ?? "available"),
    property_type: String(formData.get("property_type") ?? "Villa"),
    area_slug: String(formData.get("area_slug") ?? ""),
    price: priceRaw ? Number(priceRaw) : null,
    rent_period: String(formData.get("rent_period") ?? "") || null,
    bedrooms: Number(formData.get("bedrooms") ?? 0),
    bathrooms: Number(formData.get("bathrooms") ?? 0),
    living_area: formData.get("living_area")
      ? Number(formData.get("living_area"))
      : null,
    land_area: formData.get("land_area")
      ? Number(formData.get("land_area"))
      : null,
    address: String(formData.get("address") ?? "") || null,
    latitude: formData.get("latitude") ? Number(formData.get("latitude")) : null,
    longitude: formData.get("longitude") ? Number(formData.get("longitude")) : null,
    features: parseFeatures(String(formData.get("features") ?? "")),
    is_featured: formData.get("is_featured") === "on",
    reference: String(formData.get("reference") ?? "") || null,
  };

  let propertyId = id;

  if (id) {
    const { error } = await supabase.from("properties").update(record).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { data, error } = await supabase
      .from("properties")
      .insert(record)
      .select("id")
      .single();
    if (error) return { error: error.message };
    propertyId = data.id;
  }

  // Replace images from the newline-separated URL list.
  const imageUrls = parseLines(String(formData.get("images") ?? ""));
  if (propertyId && imageUrls.length) {
    await supabase.from("property_images").delete().eq("property_id", propertyId);
    await supabase.from("property_images").insert(
      imageUrls.map((url, i) => ({
        property_id: propertyId,
        url,
        sort_order: i,
        is_cover: i === 0,
      })),
    );
  }

  // Only the admin pages, which are force-dynamic. Revalidating a PUBLIC page
  // marks it stale, and a stale page has to be re-rendered inside the Worker —
  // which exceeds the 10 ms of CPU Workers Free allows and kills the request.
  // Public pages are published by `npm run deploy`. See (site)/layout.tsx.
  revalidatePath("/admin/properties");
  redirect("/admin/properties");
}

export async function deletePropertyAction(formData: FormData) {
  const supabase = createAdminClient();
  const id = String(formData.get("id") ?? "");
  if (supabase && id) {
    await supabase.from("properties").delete().eq("id", id);
    revalidatePath("/admin/properties");
  }
  redirect("/admin/properties");
}

/* ─────────────── Blog ─────────────── */

export async function savePostAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = createAdminClient();
  if (!supabase) {
    return {
      error:
        "Demo mode — connect Supabase (set SUPABASE_SERVICE_ROLE_KEY) to save changes.",
    };
  }
  const id = String(formData.get("id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return { error: "Title is required." };

  const published = formData.get("published") === "on";
  const record = {
    slug: String(formData.get("slug") ?? "").trim() || slugify(title),
    title,
    excerpt: String(formData.get("excerpt") ?? ""),
    content: String(formData.get("content") ?? ""),
    cover_image: String(formData.get("cover_image") ?? "") || null,
    author: String(formData.get("author") ?? "Islander Home Team"),
    tags: parseFeatures(String(formData.get("tags") ?? "")),
    published,
    published_at: published ? new Date().toISOString() : null,
  };

  if (id) {
    const { error } = await supabase.from("blog_posts").update(record).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("blog_posts").insert(record);
    if (error) return { error: error.message };
  }

  // Admin pages only — see the note in savePropertyAction.
  revalidatePath("/admin/blog");
  redirect("/admin/blog");
}

export async function deletePostAction(formData: FormData) {
  const supabase = createAdminClient();
  const id = String(formData.get("id") ?? "");
  if (supabase && id) {
    await supabase.from("blog_posts").delete().eq("id", id);
    revalidatePath("/admin/blog");
  }
  redirect("/admin/blog");
}

/* ─────────────── Leads ─────────────── */

export async function updateLeadStatusAction(formData: FormData) {
  const supabase = createAdminClient();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "new");
  if (supabase && id) {
    await supabase.from("leads").update({ status }).eq("id", id);
    revalidatePath("/admin/leads");
  }
  redirect("/admin/leads");
}

/* ─────────────── Visa service records (internal) ─────────────── */

/**
 * Confidential. These rows never appear on a public page, so nothing here
 * revalidates anything outside /admin.
 *
 * The two membership fields are read separately and stored separately: the
 * duration is in years, the fee is in baht, and they must never be combined
 * into one phrase like "THB 6,000 for 20 years".
 */
export async function saveVisaRecordAction(formData: FormData) {
  const supabase = createAdminClient();
  if (!supabase) redirect("/admin/visa");

  const text = (k: string) => {
    const v = String(formData.get(k) ?? "").trim();
    return v === "" ? null : v;
  };
  const number = (k: string) => {
    const v = String(formData.get(k) ?? "").trim();
    if (v === "") return null;
    const n = Number(v.replace(/,/g, ""));
    return Number.isFinite(n) ? n : null;
  };
  const list = (k: string) =>
    String(formData.get(k) ?? "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

  const id = String(formData.get("id") ?? "").trim();
  const row = {
    provider_name: text("provider_name") ?? "Unnamed provider",
    provider_contact: text("provider_contact"),
    membership_programme: text("membership_programme"),
    membership_duration_years: number("membership_duration_years"),
    membership_fee_thb: number("membership_fee_thb"),
    visa_fee_thb: number("visa_fee_thb"),
    government_fees_thb: number("government_fees_thb"),
    service_fees_thb: number("service_fees_thb"),
    processing_estimate: text("processing_estimate"),
    required_documents: list("required_documents"),
    applicable_property_types: list("applicable_property_types"),
    eligibility_restrictions: text("eligibility_restrictions"),
    last_verified_on: text("last_verified_on"),
    internal_comments: text("internal_comments"),
    status: (["draft", "verified", "expired"] as const).includes(
      String(formData.get("status")) as "draft",
    )
      ? String(formData.get("status"))
      : "draft",
    updated_at: new Date().toISOString(),
  };

  if (id) await supabase.from("visa_service_records").update(row).eq("id", id);
  else await supabase.from("visa_service_records").insert(row);

  revalidatePath("/admin/visa");
  redirect("/admin/visa");
}

export async function deleteVisaRecordAction(formData: FormData) {
  const supabase = createAdminClient();
  const id = String(formData.get("id") ?? "");
  if (supabase && id) {
    await supabase.from("visa_service_records").delete().eq("id", id);
    revalidatePath("/admin/visa");
  }
  redirect("/admin/visa");
}

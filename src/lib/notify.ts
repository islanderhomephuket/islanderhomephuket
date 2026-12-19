/**
 * Telegram alerts for things that arrive while nobody is looking at the site.
 *
 * The enquiry form wrote to the `leads` table and nothing else, so from the
 * first lead in September to the thirtieth at the start of December not one
 * of them reached anyone — the visitor saw "Thank you", and that was the end
 * of it. This is the missing half: the moment a lead lands, it goes to the
 * phone that can answer it.
 *
 * It uses the bot that already sends the tenant reminders, so there is no new
 * token to issue and no chat to set up.
 */

import { triageLead, triageHeading } from "@/lib/lead-triage";

const API = "https://api.telegram.org";

/**
 * A number as WhatsApp wants it, or null if it can't be one.
 *
 * A Thai mobile is written 08x… locally and 66 8x… internationally, so a
 * leading 0 on a 9–10 digit number is dropped in favour of 66. Anything
 * already carrying a country code is left as its digits.
 */
function waLink(phone: string): string | null {
  let digits = phone.replace(/\D/g, "").replace(/^00/, "");
  if (digits.startsWith("0")) digits = `66${digits.slice(1)}`;
  return digits.length >= 8 && digits.length <= 15
    ? `https://wa.me/${digits}`
    : null;
}

/** Telegram's HTML mode only cares about these three. */
function esc(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export type LeadAlert = {
  name: string;
  /** Empty when the visitor left only a phone number. */
  email: string;
  phone?: string | null;
  message?: string | null;
  property_title?: string | null;
  source?: string | null;
  /**
   * First line of the alert, already escaped, for a lead that isn't an
   * enquiry about one listing — a "find me a home" brief reads as its own
   * thing on the phone and wants answering differently.
   */
  heading?: string;
};

function render(lead: LeadAlert): string {
  // A flagged enquiry says so on its first line, so an agent or a directory
  // pitch can be skipped from the lock screen without opening anything. It
  // overrides the caller’s own heading: what kind of enquiry this is matters
  // more on the phone than which form it arrived through.
  const { kind, reason } = triageLead(lead.message);
  const flagged = triageHeading(kind);

  const lines = [
    flagged || lead.heading || "🔔 <b>ลูกค้าใหม่จากเว็บ</b>",
    "",
    `<b>ชื่อ:</b> ${esc(lead.name)}`,
  ];

  if (flagged && reason) lines.push(`<i>${esc(reason)}</i>`);

  lines.push(
    lead.property_title
      ? `<b>สนใจ:</b> ${esc(lead.property_title)}`
      : `<b>ผ่าน:</b> ${esc(lead.source || "website")}`,
  );

  // A lead may now arrive with a phone and no email, so neither line is
  // guaranteed. The number is a wa.me link: a phone-only lead is answered in
  // one tap from the alert itself.
  if (lead.email) lines.push(`<b>อีเมล:</b> ${esc(lead.email)}`);
  if (lead.phone) {
    const chat = waLink(lead.phone);
    lines.push(
      chat
        ? `<b>เบอร์:</b> <a href="${chat}">${esc(lead.phone)}</a>`
        : `<b>เบอร์:</b> ${esc(lead.phone)}`,
    );
  }

  const message = (lead.message || "").trim();
  if (message) {
    // Long enquiries are the valuable ones, but a Telegram message caps at
    // 4096 characters and the rest is on the admin page anyway.
    const body = message.length > 2000 ? `${message.slice(0, 2000)}…` : message;
    lines.push("", esc(body));
  }

  lines.push("", "https://islanderhomephuket.com/admin/leads");
  return lines.join("\n");
}

/**
 * Fire-and-report: never throws, so a Telegram outage can't cost us the lead
 * that is already safely in the database.
 */
export async function notifyNewLead(lead: LeadAlert): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) {
    console.warn("[notify] Telegram is not configured; lead saved without an alert");
    return false;
  }

  try {
    const res = await fetch(`${API}/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chat,
        text: render(lead),
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) {
      console.error("[notify] Telegram refused:", res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error("[notify] Telegram failed:", (err as Error).message);
    return false;
  }
}

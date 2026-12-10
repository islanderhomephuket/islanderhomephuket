import { CalendarCheck } from "lucide-react";
import { CONTACT, whatsappLink } from "@/lib/constants";
import { WhatsAppIcon, LineIcon } from "@/components/brand/contact-icons";

/**
 * Fixed bottom bar on property pages, phones only. Replaces the round floating
 * button there: on a phone the enquiry panel sits below the description and the
 * map — 4.6 screens down on KAT-145 — and 81% of contact clicks are on phones.
 */
export function MobileEnquiryBar({
  generalMessage,
  viewingMessage,
}: {
  generalMessage: string;
  viewingMessage: string;
}) {
  return (
    <>
      {/* Room for the bar, so it never covers the footer's last line. */}
      <div aria-hidden className="h-16 md:hidden" />
      <div
        data-cta="mobile-bar"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 gap-px border-t border-sand bg-sand pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <a
          href={whatsappLink(generalMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-14 items-center justify-center gap-2 bg-[#25D366] text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-white"
        >
          <WhatsAppIcon className="h-4 w-4" /> WhatsApp
        </a>
        <a
          href={CONTACT.line}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-14 items-center justify-center gap-2 bg-[#06C755] text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-white"
        >
          <LineIcon className="h-4 w-4" /> LINE
        </a>
        <a
          href={whatsappLink(viewingMessage)}
          target="_blank"
          rel="noopener noreferrer"
          data-enquiry="viewing"
          className="flex h-14 items-center justify-center gap-2 bg-paper text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-ink"
        >
          <CalendarCheck className="h-4 w-4" /> Viewing
        </a>
      </div>
    </>
  );
}

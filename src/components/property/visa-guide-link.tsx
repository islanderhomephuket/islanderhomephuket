/**
 * One line pointing at the visa guide, for the pages a foreign buyer lands on
 * with the question already in their head: the condo and investment tabs on
 * the homepage, /buy/condos, /buy/pool-villas.
 *
 * It says what the guide says — that a purchase does not buy a visa — rather
 * than dangling the idea that it might. A link that over-promises here would
 * undo the point of the page it links to.
 */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { VISA_GUIDE_PATH } from "@/lib/visa-guide";

export function VisaGuideLink({ className }: { className?: string }) {
  return (
    <p className={className ?? "mt-4 max-w-2xl text-sm text-paper/55"}>
      Buying from abroad? Property ownership does not by itself grant the right
      to stay in Thailand —{" "}
      <Link
        href={VISA_GUIDE_PATH}
        className="inline-flex items-center gap-1 font-medium text-paper/80 underline underline-offset-4 hover:text-paper"
      >
        read the visa and property guide
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
      .
    </p>
  );
}

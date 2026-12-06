"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useSavedCount } from "@/lib/saved";
import { cn } from "@/lib/utils";

/**
 * The way back to a shortlist.
 *
 * Always in the header, even at zero: a heart that only appears once something
 * is saved teaches nobody that saving is possible. The count rides on it as a
 * badge, and the whole thing is hydrated from localStorage, so it reads 0 for
 * the first instant of a prerendered page — unnoticeable, and the alternative
 * is rendering the header on a server that cannot know the answer.
 */
export function SavedLink({ className }: { className?: string }) {
  const count = useSavedCount();
  return (
    <Link
      href="/saved"
      aria-label={count > 0 ? `Saved properties (${count})` : "Saved properties"}
      className={cn(
        "relative inline-flex h-10 w-10 items-center justify-center text-paper/75 transition-colors hover:text-paper",
        className,
      )}
    >
      <Heart className={cn("h-5 w-5", count > 0 && "fill-current")} />
      {count > 0 && (
        <span className="absolute right-0.5 top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-paper px-1 text-[0.58rem] font-bold text-ink">
          {count}
        </span>
      )}
    </Link>
  );
}

/** The same count, as a word, for the mobile menu row. */
export function SavedCountLabel() {
  const count = useSavedCount();
  return <>{count > 0 ? ` (${count})` : ""}</>;
}

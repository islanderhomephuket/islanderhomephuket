"use client";

import { Heart } from "lucide-react";
import { toggleSaved, useIsSaved } from "@/lib/saved";
import { cn } from "@/lib/utils";

/**
 * The heart. On a card it sits over the photo; on a listing page it stands
 * beside the price as a labelled pill, because that is where the decision to
 * keep a home for later actually happens.
 */
export function SaveButton({
  id,
  title,
  variant = "icon",
  className,
}: {
  id: string;
  /** Read out by screen readers so a grid of hearts isn't a row of "Save". */
  title?: string;
  variant?: "icon" | "pill";
  className?: string;
}) {
  const saved = useIsSaved(id);
  const action = saved ? "Remove from saved" : "Save for later";

  function onClick(event: React.MouseEvent<HTMLButtonElement>) {
    // The card around this is a link to the listing. Without both of these,
    // hearting a card navigates away from the grid the visitor is scanning.
    event.preventDefault();
    event.stopPropagation();
    toggleSaved(id);
  }

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        className={cn(
          "inline-flex h-11 items-center gap-2 rounded-full border px-5 text-[0.7rem] font-semibold uppercase tracking-[0.18em] transition-colors",
          saved
            ? "border-paper bg-paper text-ink"
            : "border-paper/30 text-paper hover:border-paper hover:bg-paper/10",
          className,
        )}
      >
        <Heart className={cn("h-4 w-4", saved && "fill-current")} />
        {saved ? "Saved" : "Save"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={title ? `${action}: ${title}` : action}
      title={action}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-colors",
        saved
          ? "border-paper bg-paper text-ink"
          : "border-paper/25 bg-black/50 text-paper hover:bg-black/75",
        className,
      )}
    >
      <Heart className={cn("h-4 w-4", saved && "fill-current")} />
    </button>
  );
}

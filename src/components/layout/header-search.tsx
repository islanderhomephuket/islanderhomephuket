"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Quick text search, top right of every page.
 *
 * An icon rather than a permanent field: the bar already holds the logo,
 * seven nav links and the enquiry button, and a box wedged between them would
 * crowd exactly the part of the page that should look calm. Pressing it drops
 * a full-width panel under the bar.
 *
 * It submits to the same `?q=` the /buy and /rent filter bars read, so there
 * is no second search implementation — see `applyListingFilters`, which
 * matches whole words across the title, the area and the reference.
 */
export function HeaderSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [intent, setIntent] = useState<"buy" | "rent">("buy");
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  function submit() {
    const q = query.trim();
    router.push(q ? `/${intent}?q=${encodeURIComponent(q)}` : `/${intent}`);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        aria-label={open ? "Close search" : "Search properties"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-paper/80 transition-colors hover:bg-paper/10 hover:text-paper"
      >
        {open ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
      </button>

      {open && (
        <div className="absolute inset-x-0 top-20 border-b border-paper/10 bg-ink/95 backdrop-blur-xl">
          <div className="mx-auto flex max-w-3xl flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:px-8">
            <div className="flex w-fit shrink-0 rounded-full bg-paper/10 p-1">
              {(["buy", "rent"] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setIntent(opt)}
                  className={cn(
                    "rounded-full px-5 py-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.18em] transition-colors",
                    intent === opt
                      ? "bg-paper text-ink"
                      : "text-paper/70 hover:text-paper",
                  )}
                >
                  {opt === "buy" ? "Buy" : "Rent"}
                </button>
              ))}
            </div>

            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/40" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submit();
                  if (e.key === "Escape") setOpen(false);
                }}
                aria-label="Search by area, project or reference"
                placeholder="Search an area, a project or a reference…"
                className="h-11 w-full rounded-full border border-paper/15 bg-transparent pl-11 pr-4 text-sm text-paper outline-none transition-colors placeholder:text-paper/40 focus:border-paper/60 [&::-webkit-search-cancel-button]:appearance-none"
              />
            </div>

            <button
              type="button"
              onClick={submit}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-paper px-6 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-ink transition-transform duration-300 hover:-translate-y-0.5"
            >
              Search
            </button>
          </div>
        </div>
      )}
    </>
  );
}

"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Lifts its children into place the first time they are scrolled into view.
 *
 * The hidden state lives in CSS (`.reveal` in globals.css) rather than in
 * React state, so the server already sends the element hidden and there is no
 * frame where it flashes in at full opacity before the observer runs. That
 * does mean a visitor with JavaScript off sees an empty band — the text is
 * still in the HTML, so a crawler reading the source finds it, and this app
 * needs JavaScript for the header search and the listing tabs anyway. A
 * `<noscript><style>` would fix it, but React hoists the style out of the
 * body and the invalid markup breaks hydration for everyone else.
 *
 * It fires once and disconnects: a section that re-animated every time it
 * crossed the fold would be a nuisance on the way back up the page.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  from = "up",
}: {
  children: ReactNode;
  className?: string;
  /** Milliseconds to wait after the element appears — for staggering. */
  delay?: number;
  from?: "up" | "right";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    if (typeof IntersectionObserver === "undefined") {
      // Nothing to observe with, so just show it on the next frame rather
      // than leaving the block invisible.
      const frame = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(frame);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      // A little short of the bottom edge, so the move has started by the
      // time the element is properly on screen.
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);

  return (
    <div
      ref={ref}
      className={cn(
        "reveal",
        from === "right" && "reveal-right",
        shown && "is-visible",
        className,
      )}
      style={delay ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties) : undefined}
    >
      {children}
    </div>
  );
}

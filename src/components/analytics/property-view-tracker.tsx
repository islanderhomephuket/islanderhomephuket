"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/track";

/** One "view" per property page load. */
export function PropertyViewTracker() {
  useEffect(() => {
    trackEvent("view");
  }, []);
  return null;
}

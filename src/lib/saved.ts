"use client";

import { useSyncExternalStore } from "react";

/**
 * The saved-property shortlist, kept in the visitor's own browser.
 *
 * The site has no accounts and asks for nothing until someone decides to send
 * an enquiry, so a shortlist cannot live on the server. It lives in
 * localStorage under one key, and only the listing ids are kept: the /saved
 * page hands those ids to the API and renders live rows, so a home let or sold
 * since it was saved arrives with its stamp on it rather than as a stale card
 * at a price we no longer have.
 *
 * Every heart on the page and the counter in the header read this one store
 * through `useSyncExternalStore`, so hearting a card in a grid moves the header
 * count in the same frame, and a second tab follows through the `storage`
 * event. Nothing here touches the network and nothing identifies anyone.
 */

const KEY = "ihp.saved.v1";
/** Same-tab change signal; `storage` only fires in the *other* tabs. */
const EVENT = "ihp:saved";
/** A shortlist, not a second copy of the book. Oldest drop off the end. */
const MAX = 100;

const EMPTY: readonly string[] = Object.freeze([]);

/**
 * The snapshot every subscriber reads. Replaced on write, never mutated —
 * `useSyncExternalStore` compares it by reference to decide on a re-render,
 * so an in-place push would show up nowhere.
 */
let snapshot: readonly string[] | null = null;

function load(): readonly string[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    const ids = parsed.filter(
      (v): v is string => typeof v === "string" && v.length > 0,
    );
    return ids.length > 0 ? Object.freeze(ids.slice(-MAX)) : EMPTY;
  } catch {
    // Private browsing, a blocked store, or someone else's JSON under our key.
    return EMPTY;
  }
}

function getSnapshot(): readonly string[] {
  if (snapshot === null) snapshot = load();
  return snapshot;
}

/**
 * Prerendered HTML can't know a shortlist, so the server renders none and
 * React re-renders with the real list straight after hydration. That is what
 * `getServerSnapshot` is for — reading localStorage in `getSnapshot` alone
 * would be a hydration mismatch on every page.
 */
function getServerSnapshot(): readonly string[] {
  return EMPTY;
}

function subscribe(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    // `key` is null when a tab clears the whole store.
    if (event.key !== null && event.key !== KEY) return;
    snapshot = load();
    onChange();
  };
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function commit(next: readonly string[]): void {
  snapshot = Object.freeze(next.slice(-MAX));
  try {
    localStorage.setItem(KEY, JSON.stringify(snapshot));
  } catch {
    // A full or blocked store still leaves the shortlist working for this
    // visit; it just won't survive a reload. Better than throwing at a click.
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Adds or removes the listing, and reports whether it is now saved. */
export function toggleSaved(id: string): boolean {
  const current = getSnapshot();
  const wasSaved = current.includes(id);
  commit(wasSaved ? current.filter((v) => v !== id) : [...current, id]);
  return !wasSaved;
}

export function removeSaved(id: string): void {
  const current = getSnapshot();
  if (current.includes(id)) commit(current.filter((v) => v !== id));
}

export function clearSaved(): void {
  if (getSnapshot().length > 0) commit(EMPTY);
}

/** The shortlist in the order it was built — oldest saved first. */
export function useSavedIds(): readonly string[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useIsSaved(id: string): boolean {
  return useSavedIds().includes(id);
}

export function useSavedCount(): number {
  return useSavedIds().length;
}

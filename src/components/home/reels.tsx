"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play, Volume2, VolumeX } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { CONTACT } from "@/lib/constants";

/**
 * Three Instagram reels, loaded only when someone asks for one.
 *
 * Instagram's own embed costs 1,533 KB across 51 requests BEFORE the video
 * plays, and brings Meta's tracking with it. Three of those on the homepage
 * would have undone the work that took a mobile visit from 3,360 KB to about
 * 545 KB, on every view, for a clip most people will not watch.
 *
 * So each card is a still we host ourselves — a 640 px frame lifted from the
 * reel, 39–56 KB of WebP — and the iframe is inserted only on click. Nothing
 * reaches Instagram until a visitor chooses to watch, which also keeps the
 * page free of third-party cookies by default.
 *
 * Pointing at a card plays a silent preview: the first twenty seconds of the
 * reel, 432 px wide, 0.3–1.1 MB, served from our own origin. The embed cannot
 * be told to play, and loading one on hover would fetch 1.5 MB every time a
 * cursor crossed the row, so the preview is a separate, much smaller file
 * that is only requested once someone actually points at a card. Clicking
 * still swaps in the real reel, with its sound and its comments.
 */
const REELS: {
  id: string;
  /** Instagram serves a grid post and a reel from different embed paths. */
  kind: "reel" | "p";
  caption: string;
  alt: string;
  href: string;
}[] = [
  {
    id: "DbAIW7jxjb8",
    kind: "reel",
    caption: "Phuket Town · private lift · ฿15.9M",
    alt: "Reel: a Phuket Town home with a private lift, four bedrooms over three storeys",
    href: "/properties/luxury-pool-villa-phuket-town-ct01",
  },
  {
    id: "DbDoY6MBWXO",
    kind: "reel",
    caption: "Pool villa near UWC, Thalang · ฿12.9M",
    alt: "Reel: a 12.9 million baht brand-new pool villa in Thalang, three minutes from UWC",
    href: "/properties/thalang-brand-new-pool-villa-3-bed-near-uwc-12-9m",
  },
  {
    id: "DdTs420NTFb",
    kind: "p",
    caption: "Lakefront villa in Cherng Talay · ฿48.5M",
    alt: "Reel: a lakefront pool villa in Cherng Talay, full-height glass onto the water",
    href: "/properties/cherngtalay-lakefront-pool-villa-485m",
  },
];

export function Reels() {
  const [playing, setPlaying] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  // Someone who has asked their system for less motion did not ask for three
  // videos to start themselves under the cursor.
  const [stillsOnly, setStillsOnly] = useState(false);

  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStillsOnly(q.matches);
    sync();
    q.addEventListener("change", sync);
    return () => q.removeEventListener("change", sync);
  }, []);

  // A cursor travelling across the row touches all three cards on its way to
  // whatever it was aimed at. Without this pause that is three downloads
  // nobody asked for; with it, only a cursor that stops costs anything.
  const armed = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (armed.current) clearTimeout(armed.current); }, []);

  function enter(id: string) {
    if (armed.current) clearTimeout(armed.current);
    armed.current = setTimeout(() => setHovered(id), 180);
  }
  function leave(id: string) {
    if (armed.current) clearTimeout(armed.current);
    setHovered((v) => (v === id ? null : v));
  }

  // Sound on hover is not ours to grant: a browser will not let a video make
  // noise on its own until the visitor has interacted with the page, and it
  // rejects the play() outright if we ask with the sound on. So we ask for
  // sound first and fall back to silence when refused — then the speaker says
  // which of the two happened, and pressing it is itself the interaction that
  // unlocks the rest.
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  // Kept in a ref, not state: the preference has to be readable inside the
  // effect below without making the effect re-run and restart the clip.
  const wantSound = useRef(true);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    let gone = false;
    void (async () => {
      if (wantSound.current) {
        el.muted = false;
        try {
          await el.play();
          if (!gone) setMuted(false);
          return;
        } catch {
          // the autoplay policy turned us down; carry on silently
        }
      }
      el.muted = true;
      if (!gone) setMuted(true);
      try {
        await el.play();
      } catch {
        /* nothing left to try */
      }
    })();
    return () => {
      gone = true;
    };
  }, [hovered]);

  function toggleSound() {
    const el = videoRef.current;
    // Silent now means they are asking for sound, and the other way round.
    const sound = muted;
    wantSound.current = sound;
    setMuted(!sound);
    if (el) {
      el.muted = !sound;
      void el.play().catch(() => {});
    }
  }

  return (
    <section className="bg-charcoal py-24 sm:py-32">
      <Container>
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-paper/25" />
                <p className="kicker">On the island</p>
              </div>
              <h2 className="display-caps mt-5 text-[2rem] text-paper sm:text-[2.6rem]">
                Walk through with us
              </h2>
            </div>
            <a
              href={CONTACT.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-paper/70 transition-colors hover:text-paper"
            >
              More on Instagram →
            </a>
          </div>
        </Reveal>

        <ul className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {REELS.map((reel, i) => (
            <li key={reel.id}>
              {/* The three cards come in one after another rather than all
                  at once; they sit side by side, so the stagger is a delay,
                  not a separate trigger. The wrapper goes inside the <li>
                  because a <div> is not allowed as a child of <ul>. */}
              <Reveal delay={120 + i * 130}>
              <div
                className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-ink"
                onMouseEnter={() => enter(reel.id)}
                onMouseLeave={() => leave(reel.id)}
              >
                {playing === reel.id ? (
                  <iframe
                    src={`https://www.instagram.com/${reel.kind}/${reel.id}/embed/`}
                    title={reel.alt}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                    className="absolute inset-0 h-full w-full border-0"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setPlaying(reel.id)}
                    onFocus={() => enter(reel.id)}
                    onBlur={() => leave(reel.id)}
                    aria-label={`Play: ${reel.caption}`}
                    className="group absolute inset-0 h-full w-full"
                  >
                    <Image
                      src={`/reels/${reel.id}.webp`}
                      alt={reel.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    />
                    {hovered === reel.id && !stillsOnly && (
                      <video
                        // Keyed so a second hover starts the clip over rather
                        // than resuming wherever the cursor left it.
                        key={reel.id}
                        ref={videoRef}
                        src={`/reels/${reel.id}.mp4`}
                        poster={`/reels/${reel.id}.webp`}
                        loop
                        playsInline
                        preload="none"
                        aria-hidden="true"
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    )}
                    <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full border border-paper/70 bg-black/35 backdrop-blur-sm transition-colors duration-300 group-hover:bg-paper group-hover:text-ink">
                        <Play className="ml-0.5 h-6 w-6 fill-current text-paper transition-colors duration-300 group-hover:text-ink" />
                      </span>
                    </span>
                  </button>
                )}

                {hovered === reel.id && playing !== reel.id && !stillsOnly && (
                  <button
                    type="button"
                    onClick={toggleSound}
                    aria-label={muted ? "Turn the sound on" : "Turn the sound off"}
                    className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-paper/40 bg-black/50 text-paper backdrop-blur-sm transition-colors hover:bg-paper hover:text-ink"
                  >
                    {muted ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                )}
              </div>
              <Link
                href={reel.href}
                className="mt-4 inline-flex items-center gap-1.5 text-sm text-paper/70 transition-colors hover:text-paper"
              >
                {reel.caption}
                <span aria-hidden="true">→</span>
              </Link>
              </Reveal>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-xs text-paper/35">
          Point at a card to preview it. Browsers keep a preview silent until
          you have used the page, so press the speaker if you hear nothing.
          The full reel loads from Instagram only when you press play.{" "}
          <Link href="/contact" className="underline-offset-4 hover:text-paper/60 hover:underline">
            Ask us about any of these
          </Link>
          .
        </p>
      </Container>
    </section>
  );
}

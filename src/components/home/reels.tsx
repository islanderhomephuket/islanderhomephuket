"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import { Container } from "@/components/ui/container";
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
 */
const REELS: { id: string; caption: string; alt: string; href: string }[] = [
  {
    id: "DbAIW7jxjb8",
    caption: "Phuket Town · private lift · ฿15.9M",
    alt: "Reel: a Phuket Town home with a private lift, four bedrooms over three storeys",
    href: "/properties/luxury-pool-villa-phuket-town-ct01",
  },
  {
    id: "DbDoY6MBWXO",
    caption: "Pool villa near UWC, Thalang · ฿12.9M",
    alt: "Reel: a 12.9 million baht brand-new pool villa in Thalang, three minutes from UWC",
    href: "/properties/thalang-brand-new-pool-villa-3-bed-near-uwc-12-9m",
  },
  {
    id: "DZv8shgpjO-",
    caption: "Lake & golf view in Kathu · ฿55M",
    alt: "Reel: a four-bedroom pool villa in Kathu with lake and golf course views",
    href: "/properties/kathu-lake-golf-course-view-pool-villa-4-bed-55m",
  },
];

export function Reels() {
  const [playing, setPlaying] = useState<string | null>(null);

  return (
    <section className="bg-charcoal py-24 sm:py-32">
      <Container>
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

        <ul className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {REELS.map((reel) => (
            <li key={reel.id}>
              <div className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-ink">
                {playing === reel.id ? (
                  <iframe
                    src={`https://www.instagram.com/reel/${reel.id}/embed/`}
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
                    <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full border border-paper/70 bg-black/35 backdrop-blur-sm transition-colors duration-300 group-hover:bg-paper group-hover:text-ink">
                        <Play className="ml-0.5 h-6 w-6 fill-current text-paper transition-colors duration-300 group-hover:text-ink" />
                      </span>
                    </span>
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
            </li>
          ))}
        </ul>

        <p className="mt-8 text-xs text-paper/35">
          Videos load from Instagram only when you press play.{" "}
          <Link href="/contact" className="underline-offset-4 hover:text-paper/60 hover:underline">
            Ask us about any of these
          </Link>
          .
        </p>
      </Container>
    </section>
  );
}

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
const REELS: { id: string; caption: string; alt: string }[] = [
  {
    id: "DbAIW7jxjb8",
    caption: "Phuket City · private lift",
    alt: "Reel: a Phuket City home with a private lift, ten minutes from Royal Phuket Marina",
  },
  {
    id: "DbDoY6MBWXO",
    caption: "Pool villa in Thalang · ฿12.9M",
    alt: "Reel: a 12.9 million baht pool villa in Thalang",
  },
  {
    id: "DZv8shgpjO-",
    caption: "Golf course view in Kathu",
    alt: "Reel: a golf course view home in Kathu, two units left",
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
              <p className="mt-4 text-sm text-paper/70">{reel.caption}</p>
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

import Image from "next/image";
import { CONTACT } from "@/lib/constants";
import { WhatsAppIcon, LineIcon } from "@/components/brand/contact-icons";
import { ButtonLink } from "@/components/ui/button";
import { SITE_WIDTH } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

/**
 * The person the WhatsApp button actually reaches, beside it rather than
 * squeezed underneath.
 *
 * Third attempt. At 72 px under the buttons it was too small to register; as
 * its own full-width section with a rectangular card it was, in the user's
 * words, not pretty. This keeps it inside the enquiry band — the one place on
 * the page where someone is deciding whether to message a stranger — but moves
 * it into the band's right half, which until now held nothing but photograph,
 * and takes the portrait to 128 px.
 *
 * Fourth attempt, to the layout the user picked: the whole photograph in a
 * rounded rectangle at its own 3:4, uncropped, with the name, a short rule,
 * the role and a line of copy stacked beneath it. No circle — a circular mask
 * cut the frame down to a head, and the point of this shot is that it is a
 * real one.
 *
 * The file is the studio shot at the resolution it arrived in, 1086x1448 and
 * neither cropped nor scaled down, because the one it replaced was a 224 px
 * cut the user found too small. 80 KB of WebP.
 *
 * Fifth attempt, and the layout fix: with the whole introduction stacked
 * under the portrait, the band had a short headline on one side and a
 * photograph plus five blocks of text on the other, which read as lopsided.
 * The words all live on the left now, in one column with the headline and
 * the buttons; the right side is the photograph, and only the name and the
 * role, which belong against the face.
 */
function ConsultantPortrait() {
  return (
    <figure className="mt-12 border-t border-paper/15 pt-9 lg:mt-0 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
      <Image
        src="/team/thanya-wigg.webp"
        alt="Thanawadee (Thanya) Wigg, Phuket property consultant at Islander Home Phuket"
        width={1086}
        height={1448}
        sizes="(max-width: 1024px) 75vw, 400px"
        className="w-full max-w-[18rem] rounded-2xl sm:max-w-[21rem] lg:max-w-none"
      />
      <figcaption className="mt-7">
        <p className="font-display text-xl font-semibold leading-snug tracking-[0.01em] text-paper">
          Thanawadee (Thanya) Wigg
        </p>
        <span className="mt-4 block h-px w-12 bg-paper/35" />
        <p className="mt-4 text-[0.64rem] font-medium uppercase tracking-[0.15em] text-paper/55">
          Phuket Property Consultant
        </p>
      </figcaption>
    </figure>
  );
}

/**
 * Two paragraphs, side by side once there is room for them.
 *
 * One column capped at a readable measure left a hole in the middle of the
 * band on a wide screen — all the words crowded left, the portrait far off
 * to the right. Setting them in two columns fills that width without
 * stretching any line past the ~65 characters the eye can track.
 */
function ConsultantIntro() {
  return (
    <div className="mt-7 grid gap-x-12 gap-y-4 text-[1.0rem] leading-relaxed text-paper/75 xl:grid-cols-2">
      <p className="max-w-[34rem]">
        I&apos;m Thanya, a Thai property consultant fluent in both Thai and
        English. Having lived and worked in Phuket, I&apos;ve come to know the
        island, its different neighbourhoods, and what makes each area unique.
      </p>
      <p className="max-w-[34rem]">
        Whether you&apos;re looking to rent, buy, invest, or find a home to
        enjoy life in Phuket, I&apos;d love to help you find the right place. I
        believe in making the process personal, straightforward, and as
        stress-free as possible.
      </p>
    </div>
  );
}

/**
 * `image` lets a page hand in a real listing photo instead of the stock plate.
 * `signature` puts the consultant beside the enquiry copy — homepage only,
 * so the same band on /about and on every blog post stays as it was.
 */
export function CtaBand({
  image,
  signature = false,
}: { image?: string; signature?: boolean } = {}) {
  const copy = (
    // With the signature the left column has the whole band to itself, so it
    // is let out to the full width and each block sets its own measure;
    // capped at 2xl it bunched everything against the left edge.
    <div className={signature ? "" : "max-w-2xl"}>
      <p className="kicker text-paper/70">Let&apos;s talk</p>
      <h2 className="display-caps mt-5 max-w-2xl text-[2rem] text-paper sm:text-[3.2rem]">
        Ready to find your Phuket home?
      </h2>
      {signature ? (
        <>
          <ConsultantIntro />
          {/* The band keeps its promise, but in the voice of the person who
              makes it — "our advisors" sat badly against "I'm Thanya" two
              lines above. */}
          <p className="mt-7 max-w-3xl text-lg text-paper/75">
            Tell me what you&apos;re looking for and I&apos;ll put a shortlist
            together — usually within 24 hours.
          </p>
        </>
      ) : (
        <p className="mt-5 text-lg text-paper/75">
          Tell us what you&apos;re looking for and our advisors will curate a
          shortlist for you — usually within 24 hours.
        </p>
      )}
      <div className="mt-9 flex flex-wrap gap-4">
        <ButtonLink href="/contact" variant="gold" size="lg">
          Make an Enquiry
        </ButtonLink>
        <a
          href={CONTACT.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-14 items-center justify-center gap-2 rounded-full border border-paper/30 px-8 text-sm font-semibold uppercase tracking-[0.18em] text-paper transition-colors hover:border-paper hover:bg-paper/10"
        >
          <WhatsAppIcon className="h-5 w-5" /> WhatsApp
        </a>
        <a
          href={CONTACT.line}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-14 items-center justify-center gap-2 rounded-full border border-paper/30 px-8 text-sm font-semibold uppercase tracking-[0.18em] text-paper transition-colors hover:border-paper hover:bg-paper/10"
        >
          <LineIcon className="h-5 w-5" /> LINE
        </a>
      </div>
    </div>
  );

  return (
    <section className="bg-ink px-2 py-6 sm:px-3">
      <div className="relative overflow-hidden rounded-[var(--radius-frame)] py-24 sm:py-32">
      <Image
        src={image ?? "/properties/villa-3.webp"}
        alt=""
        fill
        sizes="100vw"
        className="object-cover opacity-70"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/88 via-black/60 to-black/20" />
      {/* The band's right half carries the portrait now, and a bright
          interior shot behind it kills the contrast. Only added with the
          signature, so /about and the blog keep the band as it was. */}
      {signature && (
        <div className="absolute inset-0 bg-black/45" />
      )}
      <div className={cn(SITE_WIDTH, "relative mx-auto px-5 sm:px-8 lg:px-12")}>
        <div
          className={cn(
            signature
              ? "grid gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-center lg:gap-16"
              : "",
          )}
        >
        {/* Only the homepage band moves on scroll: the copy rises, then the
            portrait slides in a fifth of a second behind it. The same band
            on /about and on the blog is left alone. */}
        {signature ? <Reveal>{copy}</Reveal> : copy}
        {signature && (
          <Reveal from="right" delay={220}>
            <ConsultantPortrait />
          </Reveal>
        )}
        </div>
      </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import Image from "next/image";
import { BedDouble, Bath, Maximize, LandPlot, ArrowUpRight } from "lucide-react";
import { isHotel, propertyPhrase } from "@/lib/seo";
import { signatureCover } from "@/lib/signature";
import type { Property } from "@/lib/types";
import { AREAS } from "@/lib/constants";
import { cn, formatDateShort, formatRent, formatTHB } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { SaveButton } from "@/components/property/save-button";
import { isTenantedNow } from "@/lib/sale-signals";

const NEW_LISTING_MS = 7 * 24 * 60 * 60 * 1000;

export function PropertyCard({
  property,
  signature = false,
}: {
  property: Property;
  /** Homepage Signature cover: clean photo, big two-line headline. */
  signature?: boolean;
}) {
  const sig = signature ? signatureCover(property) : null;
  const area = AREAS.find((a) => a.slug === property.area_slug);
  const isBoth = property.listing_type === "both";
  const isRent = property.listing_type === "rent";
  const rentStr = formatRent(
    isBoth ? property.rent_price : property.price,
    property.rent_period,
  );
  const priceMain = isRent ? rentStr : formatTHB(property.price);
  const priceSub = isBoth ? rentStr : null;
  const priceLabel = isRent ? "Rent" : isBoth ? "Sale / Rent" : "Price";
  const badgeLabel = isRent ? "For Rent" : isBoth ? "Sale / Rent" : "For Sale";
  const cover =
    sig?.image ?? property.cover_image ?? "/properties/villa-1.webp";
  // One clock for the two things on this card that age: the New badge and
  // the date the home comes free.
  const now = Date.now();
  // "New" drops off by itself once the listing is a week old — nothing to
  // clear by hand. Pages revalidate hourly (or on POST /api/revalidate), so it can linger that long.
  const isNew =
    !!property.created_at &&
    now - new Date(property.created_at).getTime() < NEW_LISTING_MS;
  /**
   * "Available 1 Mar" — a home that is let until March looks exactly like a
   * free one in a grid of thumbnails, and the line that says otherwise is
   * three paragraphs into a page nobody has opened yet. Read off the
   * description on the server (see `lib/availability.ts`); checked against
   * the clock here so a date that has passed drops off on its own, the way
   * the New badge does, without waiting for a deploy.
   */
  const freeFrom =
    property.available_from &&
    property.available_label &&
    new Date(`${property.available_from}T00:00:00Z`).getTime() > now
      ? property.available_label
      : null;
  // `updated_at` moves whenever the listing itself changes — price, copy,
  // photos, availability. Falls back to the day it was first published.
  const updatedLabel = formatDateShort(property.updated_at || property.created_at);
  /**
   * The badges the listing's own copy supports, most useful first, and never
   * more than two: a photo behind five pills is a photo nobody looks at.
   * Everything here is parsed in `lib/sale-signals` from text we wrote, so a
   * card claims a tenant or a cut price only where the listing says so.
   */
  const sig2 = property.signals;
  const tenantedNow = isTenantedNow(property, now);
  // A villa's "also for rent at 300,000 a month" is an asking rent on an
  // empty house, not income: the rent line belongs to the investment condos
  // the figure was written for.
  const isCondo = /condo|apartment/i.test(property.property_type);
  const reducedFrom =
    sig2?.priceReducedFrom && property.price && sig2.priceReducedFrom > property.price
      ? sig2.priceReducedFrom
      : null;
  /**
   * Freehold / Leasehold / Off-Plan, the three things a buyer wants settled
   * before they click. They come from `lib/sale-signals` and only exist
   * where the listing says so, so a card is never silent about tenure
   * because we guessed wrong — it is silent because we were not told.
   *
   * These are facts, not selling points, so they take the same quiet dark
   * pill as "For Sale" and leave the bright ones to Price Reduced and Sea
   * View. A Signature cover has a headline across the photo and gets none.
   */
  const tenureBadges = sig
    ? []
    : [...(sig2?.tenure ?? []), ...(sig2?.offPlan ? ["Off-Plan"] : [])];
  const signalBadges = [
    reducedFrom ? "Price Reduced" : null,
    tenantedNow ? "Tenanted" : null,
    sig2?.brandNew ? "Brand New" : null,
    sig2?.seaView ? "Sea View" : null,
    isNew ? "New Listing" : null,
  ]
    .filter((b): b is string => b != null)
    // A Signature cover already carries a headline across the photo: it gets
    // one badge, and never one that repeats what the headline just said
    // ("BRAND NEW" over a card headlined BRAND NEW 4-BED VILLA).
    .filter(
      (b) =>
        !sig ||
        !`${sig.headline} ${sig.action}`
          .toLowerCase()
          .includes(b.toLowerCase().replace(" listing", "")),
    )
    // Four pills across the top of a photo is the most that still reads as
    // information; past that it is a sticker album and the photograph —
    // which is what actually sells the place — disappears behind it. Tenure
    // goes first because it decides whether a buyer can own the thing at all.
    .slice(0, sig ? 1 : Math.max(0, 3 - tenureBadges.length));
  const statusLabel =
    property.status === "reserved"
      ? "Reserved"
      : property.status === "sold"
        ? "Sold"
        : property.status === "rented"
          ? "Rented"
          : null;

  return (
    // The heart is a button and the card is a link, so the two are siblings
    // inside this wrapper: a <button> nested in an <a> is invalid markup, and
    // the hover lift has to belong to whatever holds both of them.
    <div className="group relative flex flex-col overflow-hidden rounded-[1.5rem] border border-paper/10 bg-charcoal transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-paper/25">
      <SaveButton
        id={property.id}
        title={property.title}
        className="absolute right-[1.375rem] top-[1.375rem] z-10"
      />
      <Link
        href={`/properties/${property.slug}`}
        className="flex flex-1 flex-col"
      >
        {/* A size container, so the Signature headline scales with the card. */}
        <div className="relative m-2 aspect-[4/3] overflow-hidden rounded-[1.1rem] [container-type:inline-size]">
          <Image
            src={cover}
            alt={propertyPhrase(property)}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-[1.1s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
          {/* Keeps the badges readable over bright photography */}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/45 to-transparent" />
          {sig && !statusLabel && (
            <>
              <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-[5cqw] font-display uppercase text-white">
                <p
                  data-signature="headline"
                  className="whitespace-pre text-[9.4cqw] font-extrabold leading-[1.02] tracking-tight"
                >
                  {sig.headline}
                </p>
                <p
                  data-signature="sub"
                  className="mt-[2cqw] whitespace-nowrap text-[5.4cqw] font-semibold leading-none tracking-[0.16em] text-white/90"
                >
                  {sig.action}
                </p>
              </div>
            </>
          )}

          {/* Two rows, not one.
              The reference pill and the heart hold the top right corner, so
              anything sharing that line has about half the photo's width to
              work with — at three-up on a laptop that is 136 px, and
              "Freehold" and "Leasehold" together need more. One line each
              down the left edge was the result, and four stacked pills bury
              the villa. So the sale/rent pill and the marketing badges keep
              the top line and leave room for the reference; the tenure runs
              underneath at full width, where all three fit side by side. */}
          <div className="absolute inset-x-3.5 top-3.5 flex flex-col items-start gap-1.5">
            <div className="flex flex-wrap items-center gap-2 pr-[7.5rem]">
              {/* The Signature headline already says sale or rent, and the
                  section heading already says featured. */}
              {!sig && <Badge tone="dark">{badgeLabel}</Badge>}
              {!statusLabel &&
                signalBadges.map((b) => (
                  <Badge key={b} tone={b === "New Listing" ? "gold" : "light"} className="gap-1.5">
                    {b === "New Listing" && (
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    )}
                    {b}
                  </Badge>
                ))}
            </div>
            {!statusLabel && tenureBadges.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {tenureBadges.map((b) => (
                  // Smaller than the pills above: these answer a question a
                  // buyer has rather than make a claim, and at full size
                  // three of them are a second headline across the photo.
                  <Badge
                    key={b}
                    tone="dark"
                    className="px-2 py-[0.15rem] text-[0.56rem] tracking-[0.1em]"
                  >
                    {b}
                  </Badge>
                ))}
              </div>
            )}
          </div>
          {property.reference && (
            <span className="absolute right-14 top-3.5 rounded-full border border-paper/20 bg-black/55 px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-paper backdrop-blur-md">
              {property.reference}
            </span>
          )}
          {freeFrom && (
            // Orange, and above the Rented stamp: this is the one thing on the
            // card a let home still has to say. Signature covers keep their
            // bottom edge for the headline, so it goes to the top there.
            <span
              className={cn(
                "absolute z-20 inline-flex items-center rounded-full border border-orange-400/60 bg-black/70 px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-orange-400 backdrop-blur-md",
                sig ? "left-3.5 top-3.5" : "bottom-3.5 left-3.5",
              )}
            >
              Available {freeFrom}
            </span>
          )}
          {statusLabel && (
            // The one place colour breaks the monochrome system: a sold listing
            // has to read as sold at a glance, from a thumbnail, on a phone.
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <span
                className={`-rotate-6 rounded-lg border-2 border-white/90 px-8 py-3 text-2xl font-extrabold uppercase tracking-[0.25em] text-white shadow-2xl ${
                  property.status === "reserved" ? "bg-amber-500" : "bg-red-600"
                }`}
              >
                {statusLabel}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col px-6 pb-6 pt-3">
          <div className="text-[0.66rem] uppercase tracking-[0.22em] text-paper/45">
            {/* The area is the first thing a buyer filters on in their head,
                so it reads at full strength and the type stays beside it. */}
            <span className="font-semibold text-paper/80">{area?.name ?? "Phuket"}</span>
            {" · "}
            {property.property_type}
          </div>
          <h3 className="mt-2.5 font-display text-lg font-medium leading-snug text-paper">
            {property.title}
          </h3>

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-paper/55">
            {property.bedrooms > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <BedDouble className="h-4 w-4 text-paper/40" />
                {property.bedrooms} {isHotel(property) ? "Rooms" : "Bed"}
              </span>
            )}
            {property.bathrooms > 0 && !isHotel(property) && (
              <span className="inline-flex items-center gap-1.5">
                <Bath className="h-4 w-4 text-paper/40" />
                {property.bathrooms} Bath
              </span>
            )}
            {/* Built-up and land are different questions and were sharing one
                figure: a card showing "412 m²" for a 280 m² house on a 412 m²
                plot told a buyer the wrong thing either way round. */}
            {property.living_area != null && property.living_area > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Maximize className="h-4 w-4 text-paper/40" />
                {property.living_area} m² built
              </span>
            )}
            {property.land_area != null && property.land_area > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <LandPlot className="h-4 w-4 text-paper/40" />
                {property.land_area} m² land
              </span>
            )}
          </div>

          {/* When this listing was last touched. A buyer scanning a grid wants to
              know the stock is current, and an undated listing reads as stale
              whether it is or not. */}
          {updatedLabel && (
            <p className="mt-3 text-[0.62rem] uppercase tracking-[0.18em] text-paper/35">
              Updated {updatedLabel}
            </p>
          )}

          <div className="mt-auto flex items-end justify-between gap-3 border-t border-paper/10 pt-5 mt-6">
            <div>
              <p className="text-[0.62rem] uppercase tracking-[0.2em] text-paper/40">
                {priceLabel}
              </p>
              <p className="mt-1 font-display text-[1.4rem] font-semibold leading-tight text-paper">
                {priceMain}
              </p>
              {/* Both figures, side by side. A "price reduced" badge with no
                  old number on the card is an advert, not information. */}
              {reducedFrom && (
                <p className="mt-0.5 text-xs text-paper/45 line-through">
                  {formatTHB(reducedFrom)}
                </p>
              )}
              {priceSub && (
                <p className="text-xs text-paper/55">or {priceSub}</p>
              )}
              {/* Investment condos: what the unit earns and what that is as a
                  gross yield. Both come off the listing's own copy, and the
                  yield only exists where a stated rent met a real asking
                  price — see `lib/sale-signals`. */}
              {/* Only where a tenant is actually in place. "Also for rent at
                  300,000 a month" is an asking rent on an empty house, and
                  printing it as income would be the invented return the brief
                  rules out. */}
              {sig2?.monthlyIncome && (tenantedNow || isCondo) && (
                <p className="mt-1.5 text-xs text-paper/60">
                  {tenantedNow ? "Rental income" : "Rents at"}{" "}
                  {formatTHB(sig2.monthlyIncome)}/mo
                  {sig2.grossYield != null && (
                    <span className="ml-1.5 font-semibold text-paper/85">
                      · {sig2.grossYield}% gross
                    </span>
                  )}
                </p>
              )}
              {/* The shortest let the owner will take, under the price, where
                  the eye already is. Most of the enquiries we lose time on are
                  people asking for one month on a house let by the year: they
                  saw a monthly figure on a card and nothing that said
                  otherwise. The yearly-only case is the one that costs us, so
                  it gets the solid pill; the rest sit quiet. */}
              {property.rental_term_label && (
                <span
                  className={cn(
                    "mt-2.5 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.14em]",
                    property.rental_term === "year"
                      ? "border-paper bg-paper text-ink"
                      : "border-paper/25 text-paper/65",
                  )}
                >
                  {property.rental_term_label}
                </span>
              )}
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-paper/25 text-paper transition-colors duration-300 group-hover:border-paper group-hover:bg-paper group-hover:text-ink">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}

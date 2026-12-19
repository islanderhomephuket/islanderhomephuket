import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BedDouble,
  Bath,
  Maximize,
  LandPlot,
  MapPin,
  Check,
  Hash,
  Home,
  CalendarClock,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Badge } from "@/components/ui/badge";
import { Gallery } from "@/components/property/gallery";
import { SaveButton } from "@/components/property/save-button";
import { ListingProse } from "@/components/property/listing-prose";
import { parseRentalTerm, rentalTermSentence } from "@/lib/rental-term";
import { MapEmbed } from "@/components/property/map-embed";
import {
  getProjectLocation,
  nearbyLandmarks,
} from "@/lib/project-locations";
import { PropertyGrid } from "@/components/property/property-grid";
import { ContactForm } from "@/components/forms/contact-form";
import { MobileEnquiryBar } from "@/components/property/mobile-enquiry-bar";
import { PropertyViewTracker } from "@/components/analytics/property-view-tracker";
import {
  BUYER_QUESTIONS,
  buyerQuestionMessage,
  enquiryMessage,
} from "@/lib/enquiry";
import { WhatsAppIcon } from "@/components/brand/contact-icons";
import { getArea, whatsappLink, SITE } from "@/lib/constants";
import {
  getPropertyBySlug,
  getRelatedProperties,
  getAllPropertySlugs,
} from "@/lib/data";
import {
  formatArea,
  formatDateShort,
  formatRent,
  formatTHB,
  oneYearLeaseOnly,
} from "@/lib/utils";
import {
  propertyTitle,
  propertyPhrase,
  propertyDescription,
  propertyJsonLd,
  propertyBreadcrumb,
  bedroomLabel,
  typeLabel,
  isHotel,
} from "@/lib/seo";

// Every slug comes from generateStaticParams, so an unknown one must 404
// rather than render on demand: an on-demand render exceeds the 10 ms of CPU
// Workers Free allows and the request is killed. See (site)/layout.tsx.
export const dynamicParams = false;

export async function generateStaticParams() {
  const slugs = await getAllPropertySlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) return { title: "Property not found" };
  const area = getArea(property.area_slug);
  // Absolute: the search phrase already fills the SERP line, so the site-wide
  // " | Islander Home Phuket" suffix would only get truncated away.
  const searchTitle = propertyTitle(property);
  const description = propertyDescription(property);
  return {
    title: { absolute: `${searchTitle} | ${SITE.shortName}` },
    description,
    alternates: { canonical: `/properties/${property.slug}` },
    openGraph: {
      type: "article",
      title: `${property.title} — ${propertyPhrase(property)}`,
      description,
      url: `/properties/${property.slug}`,
      images: property.cover_image ? [{ url: property.cover_image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: searchTitle,
      description,
      images: property.cover_image ? [property.cover_image] : undefined,
    },
    robots:
      property.status === "sold" || property.status === "rented"
        ? { index: false, follow: true }
        : { index: true, follow: true },
    other: { "property:area": area?.name ?? "Phuket" },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) notFound();

  const area = getArea(property.area_slug);
  const projectLocation = getProjectLocation(property);
  const related = await getRelatedProperties(property);
  const isBoth = property.listing_type === "both";
  const isRent = property.listing_type === "rent";
  /**
   * The shortest let the owner will take, said three times on this page:
   * beside the price, lit up inside the description, and once more in the
   * enquiry panel. Nearly every enquiry we answer and then drop is someone
   * who wanted a month on a house let by the year, so by the time the
   * WhatsApp button is in reach it should be impossible to have missed.
   */
  const term = parseRentalTerm(property);
  const saleStr = formatTHB(property.price);
  const rentStr = formatRent(
    isBoth ? property.rent_price : property.price,
    property.rent_period,
  );
  const priceLabel = isRent ? "Rent" : isBoth ? "For Sale / Rent" : "Guide Price";
  const price = isRent ? rentStr : saleStr;

  // The term goes into the message the visitor sends us, not just onto the
  // page they skimmed: it arrives in the chat in their own words, so the
  // mismatch shows up in the first line instead of three replies later.
  // Same builder for every button on this page — see lib/enquiry.ts.
  const enquiryListing = {
    ref: property.reference ?? property.slug,
    title: property.title,
    price: isBoth ? `${saleStr} or ${rentStr}` : price,
    url: `${SITE.url}/properties/${property.slug}`,
    term: term?.label ?? null,
    sale: property.listing_type === "sale",
  };
  const askBuyer =
    property.listing_type === "sale" && property.status === "available";
  // Shown twice: in the enquiry panel, and under the specs on phones, where the
  // panel sits below the map and most buyers never reach it.
  const buyerQuestions = askBuyer && (
    <ul data-cta="listing" className="mt-4 grid gap-2">
      {BUYER_QUESTIONS.map((q) => (
        <li key={q.label}>
          <a
            href={whatsappLink(buyerQuestionMessage(enquiryListing, q.ask))}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 items-center justify-between gap-3 border border-sand px-4 py-2.5 text-sm text-paper transition-colors hover:border-paper/50"
          >
            {q.label}
            <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#25D366]" />
          </a>
        </li>
      ))}
    </ul>
  );
  const headerMsg = enquiryMessage(enquiryListing, "general", "header button");
  const barGeneralMsg = enquiryMessage(enquiryListing, "general", "mobile bar");
  const barViewingMsg = enquiryMessage(enquiryListing, "viewing", "mobile bar");
  const updatedLabel = formatDateShort(property.updated_at || property.created_at);

  const specs = [
    property.bedrooms > 0 && {
      icon: BedDouble,
      label: isHotel(property) ? "Rooms" : "Bedrooms",
      value: property.bedrooms,
    },
    property.bathrooms > 0 &&
      !isHotel(property) && {
        icon: Bath,
        label: "Bathrooms",
        value: property.bathrooms,
      },
    property.living_area && {
      icon: Maximize,
      label: "Living area",
      value: formatArea(property.living_area),
    },
    property.land_area && {
      icon: LandPlot,
      label: "Land area",
      value: formatArea(property.land_area),
    },
    oneYearLeaseOnly(property) && {
      icon: CalendarClock,
      label: "Lease Term",
      value: "1 Year Only",
    },
  ].filter(Boolean) as { icon: typeof BedDouble; label: string; value: string | number }[];

  // JSON-LD for SEO: the listing itself, plus the trail Google draws under the result.
  const jsonLd = propertyJsonLd(property);
  const breadcrumbLd = propertyBreadcrumb(property);
  const intentPath = isRent ? "rent" : "buy";
  const areaHubHref = area ? `/${intentPath}/${area.slug}` : `/${intentPath}`;
  const searchPhrase = propertyPhrase(property);
  const bedsWord = bedroomLabel(property).toLowerCase();
  const typeWord = typeLabel(property).toLowerCase();

  return (
    <article>
      {/* Read by ContactClickTracker to label enquiries RENT/BUY and by listing. */}
      <span
        hidden
        data-listing-intent={property.listing_type === "rent" ? "rent" : "buy"}
        data-listing-ref={property.reference ?? property.slug}
        data-listing-wa={whatsappLink(headerMsg)}
      />
      <PropertyViewTracker />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      {/* Breadcrumb + title */}
      <section className="bg-ink pb-10 pt-28">
        <Container>
          <nav className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.14em] text-paper/50">
            <Link href="/" className="hover:text-gold">
              Home
            </Link>
            <span>/</span>
            <Link href={`/${intentPath}`} className="hover:text-gold">
              {isRent ? "Rent" : "Buy"}
            </Link>
            {area && (
              <>
                <span>/</span>
                <Link href={areaHubHref} className="hover:text-gold">
                  {area.name}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="text-paper/80">{property.title}</span>
          </nav>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="flex flex-wrap gap-2">
                <Badge tone="gold">
                  {isRent ? "For Rent" : isBoth ? "For Sale / Rent" : "For Sale"}
                </Badge>
                <Badge tone="light">{property.property_type}</Badge>
                {property.reference && (
                  <Badge tone="muted">Ref {property.reference}</Badge>
                )}
              </div>
              {property.status !== "available" && (
                <div
                  className={`mt-5 inline-flex items-center gap-4 rounded-xl px-6 py-3 text-white shadow-lg ${
                    property.status === "reserved" ? "bg-amber-500" : "bg-red-600"
                  }`}
                >
                  <span className="text-3xl font-extrabold uppercase tracking-[0.2em] sm:text-4xl">
                    {property.status}
                  </span>
                  <span className="hidden text-sm font-medium text-white/90 sm:inline">
                    {property.status === "reserved"
                      ? "Under offer"
                      : "No longer available — ask us for similar homes"}
                  </span>
                </div>
              )}
              <h1 className="mt-4 font-display text-4xl font-semibold text-paper sm:text-5xl">
                {property.title}
              </h1>
              {/* The searchable phrase, in prose — the H1 above is the human name. */}
              <p className="mt-2 text-paper/70">{searchPhrase}</p>
              <p className="mt-3 inline-flex items-center gap-2 text-paper/70">
                <MapPin className="h-4 w-4 text-gold" />
                {projectLocation
                  ? `${projectLocation.areaLabel} · ${projectLocation.sublabel}`
                  : (property.address ?? area?.name ?? "Phuket, Thailand")}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-[0.18em] text-paper/50">
                {priceLabel}
              </p>
              <p className="font-display text-3xl font-semibold text-paper sm:text-4xl">
                {price}
              </p>
              {isBoth && (
                <p className="mt-1 text-sm text-paper/70">or {rentStr}</p>
              )}
              {/* Beside the price, and again inside the description below:
                  the shortest let the owner will take. A tenant who needs one
                  month on a yearly-only house should read it here, not in our
                  reply two days later. */}
              {term && (
                <p className="mt-3 flex justify-end">
                  <span
                    className={`inline-flex items-center rounded-full border px-3.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] ${
                      term.id === "year"
                        ? "border-paper bg-paper text-ink"
                        : "border-paper/30 text-paper/75"
                    }`}
                  >
                    {term.label}
                  </span>
                </p>
              )}
              {/* Beside the price, where the "not today, but keep it" decision
                  is actually made. */}
              <SaveButton
                id={property.id}
                variant="pill"
                className="mt-4"
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Gallery */}
      <section className="bg-charcoal py-10">
        <Container>
          <div className="relative">
            <Gallery
              images={property.images ?? []}
              title={property.title}
              property={property}
            />
            {property.status !== "available" && (
              <div className="pointer-events-none absolute left-0 top-0 z-10 h-40 w-40 overflow-hidden rounded-tl-[1.1rem]">
                <span
                  className={`absolute left-[-52px] top-[34px] w-[220px] -rotate-45 py-2 text-center text-lg font-extrabold uppercase tracking-[0.3em] text-white shadow-lg ${
                    property.status === "reserved" ? "bg-amber-500" : "bg-red-600"
                  }`}
                >
                  {property.status}
                </span>
              </div>
            )}
          </div>
        </Container>
      </section>

      {/* Body */}
      <section className="bg-charcoal pb-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr]">
            {/* Left */}
            <div>
              {/* Specs */}
              <div className="grid grid-cols-2 gap-px overflow-hidden border border-sand bg-sand sm:grid-cols-4">
                {specs.map((s) => {
                  const Icon = s.icon;
                  return (
                    <div key={s.label} className="bg-charcoal p-5 text-center">
                      <Icon className="mx-auto h-6 w-6 text-gold-dark" />
                      <p className="mt-3 font-display text-xl font-semibold text-paper">
                        {s.value}
                      </p>
                      <p className="text-xs uppercase tracking-[0.14em] text-paper/50">
                        {s.label}
                      </p>
                    </div>
                  );
                })}
              </div>

              {askBuyer && (
                <div id="buyer-questions" className="mt-8 lg:hidden">
                  <p className="text-sm text-paper/70">
                    Thinking of buying? Tap a question to ask us on WhatsApp.
                  </p>
                  {buyerQuestions}
                </div>
              )}

              {/* Description */}
              <div className="mt-12">
                <SectionHeading
                  kicker="Overview"
                  title={`About this ${[bedsWord, typeWord].filter(Boolean).join(" ")} ${
                    isRent ? "for rent" : "for sale"
                  } in ${area?.name ?? "Phuket"}`}
                />
                <ListingProse text={property.description} />
              </div>

              {/* Features */}
              {property.features.length > 0 && (
                <div className="mt-12">
                  <SectionHeading kicker="Features" title="What's included" />
                  <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                    {property.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-center gap-3 border border-sand bg-ink/40 px-4 py-3 text-sm text-paper/75"
                      >
                        <Check className="h-4 w-4 shrink-0 text-gold-dark" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Map */}
              <div className="mt-12">
                <SectionHeading
                  kicker="Location"
                  title={projectLocation?.areaLabel ?? area?.name ?? "Phuket"}
                  description={projectLocation?.sublabel}
                />
                <div className="mt-6 h-[26rem] overflow-hidden border border-sand">
                  <MapEmbed
                    query={
                      projectLocation || property.latitude ? undefined : area?.mapQuery
                    }
                    lat={projectLocation?.coords.lat ?? property.latitude}
                    lng={projectLocation?.coords.lng ?? property.longitude}
                    zoom={projectLocation ? 16 : 13}
                    title={`${property.title} location`}
                  />
                </div>
                {projectLocation && (
                  <div className="mt-6 border border-sand bg-ink/40 px-5 py-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-paper/50">
                      {projectLocation.name} — what&rsquo;s nearby
                    </p>
                    <ul className="mt-3 space-y-2">
                      {nearbyLandmarks(projectLocation).map((l) => (
                        <li
                          key={l.name}
                          className="flex items-baseline justify-between gap-4 text-sm"
                        >
                          <span className="text-paper/80">{l.name}</span>
                          <span className="shrink-0 tabular-nums text-paper/55">
                            {l.distance}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-xs text-paper/40">
                      Straight-line distances from the building.
                    </p>
                  </div>
                )}
                {area && (
                  <p className="mt-6 text-sm text-paper/70">
                    See every{" "}
                    <Link href={areaHubHref} className="text-gold hover:underline">
                      property {isRent ? "for rent" : "for sale"} in {area.name}
                    </Link>
                    , or read the{" "}
                    <Link
                      href={`/areas/${area.slug}`}
                      className="text-gold hover:underline"
                    >
                      {area.name} area guide
                    </Link>
                    .
                  </p>
                )}
              </div>
            </div>

            {/* Right — sticky enquiry */}
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="border border-sand bg-ink/40 p-6">
                <div className="flex items-center justify-between border-b border-sand pb-4">
                  <div className="flex items-center gap-2 text-sm text-paper/60">
                    <Hash className="h-4 w-4 text-gold-dark" />
                    {property.reference ?? property.slug}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-paper/60">
                    <Home className="h-4 w-4 text-gold-dark" />
                    {property.property_type}
                  </div>
                </div>

                {/* The enquiry panel is where someone decides whether this is
                    still live, so the date belongs here and not buried below. */}
                {updatedLabel && (
                  <p className="mt-3 text-xs uppercase tracking-[0.16em] text-paper/40">
                    Updated {updatedLabel}
                  </p>
                )}

                <h3 className="mt-5 font-display text-2xl font-semibold text-paper">
                  {askBuyer ? "Thinking of buying this home?" : "Enquire about this property"}
                </h3>
                <p className="mt-2 text-sm text-paper/60">
                  {askBuyer
                    ? "Ask about ownership, the costs on top of the price, or a viewing. Tap a question to send it on WhatsApp."
                    : "Speak with an Islander Home advisor — viewings arranged at your convenience."}
                </p>
                {buyerQuestions}

                {/* In the way of the WhatsApp button on purpose. */}
                {term && (
                  <p className="mt-4 flex items-start gap-2.5 rounded-xl border border-paper/20 bg-paper/[0.06] px-4 py-3 text-sm leading-relaxed text-paper">
                    <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-paper/55" />
                    <span>{rentalTermSentence(term)}</span>
                  </p>
                )}

                {/* WhatsApp and LINE now live inside the panel, BELOW the
                    questions: the chat they open carries whatever has been
                    answered, instead of a paragraph that says only that
                    someone clicked. */}
                <div className="mt-5">
                  <ContactForm
                    propertyId={property.id}
                    propertyTitle={property.title}
                    propertyReference={property.reference ?? property.slug}
                    source="property-detail"
                    compact
                    sale={!isRent}
                    listing={enquiryListing}
                  />
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="bg-ink py-24">
          <Container>
            <SectionHeading
              kicker="You may also like"
              title="Similar properties"
            />
            <div className="mt-12">
              <PropertyGrid properties={related} />
            </div>
          </Container>
        </section>
      )}
      <MobileEnquiryBar
        generalMessage={barGeneralMsg}
        viewingMessage={barViewingMsg}
      />
    </article>
  );
}

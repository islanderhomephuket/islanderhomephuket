import { normalizePropertyType } from "./property-type-pages";
import type { Property } from "./types";

/**
 * Covers for the homepage's "Signature" cards: one clean photo and a two-line
 * headline, all set the same way, so a flyer and a phone photo read as one set.
 * Only that section uses them — galleries and other grids keep their own cover.
 */
const MEDIA = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/property-media`;

interface SignatureCover {
  /** What it is, in a few words. "\n" breaks it onto a second big line. */
  headline: string;
  /** The small line, where "For Sale" / "For Rent" is not the thing to say. */
  sub?: string;
  /** A photo with no lettering on it, where the listing's own cover will not do. */
  image?: string;
}

const COVERS: Record<string, SignatureCover> = {
  "chalong-aceller-condo-sea-view-corner-resale-3-1m": {
    headline: "Sea View Condo",
    image: `${MEDIA}/chalong-aceller-condo-sea-view-corner-resale-3-1m/7.jpg`,
  },
  "kathu-dcondo-reef-short-term-condo-20k": {
    headline: "Short Term",
    sub: "D Condo Reef",
  },
  "vimannaya-residence-nai-harn-rw-21": {
    headline: "Luxury\nPool Villa",
    sub: "Nai Harn · For Sale",
  },
  "annara-luxury-pool-villa-cherng-talay-bt08": {
    headline: "Stunning\nPool Villa",
    image: `${MEDIA}/annara-luxury-pool-villa-cherng-talay-bt08/2.jpg`,
  },
  "phuket-town-hotel-lease-700k": {
    headline: "Old Town Hotel",
    image: "/signature/htl-001.jpg",
  },
  "luxury-pool-villa-phuket-town-ct01": {
    headline: "House with Lift",
    sub: "In Phuket City",
    // The living floor with the stairs and the lift, picked by the user.
    image: `${MEDIA}/luxury-pool-villa-phuket-town-ct01/new-04.jpg`,
  },
  "rawai-brand-new-2-bed-house-pets-45k": {
    headline: "2-Bed\nShort Term",
    sub: "5 Min to Rawai Beach",
  },
  "sirey-seafront-luxury-hotel-resort-for-sale-15b": {
    headline: "5-Star Hotel",
    image: "/signature/htl-005.jpg",
  },
  "cherngtalay-lakefront-pool-villa-485m": {
    headline: "Lakefront Villa",
    image: `${MEDIA}/cherngtalay-lakefront-pool-villa-485m/2.jpg`,
  },
};

/** The two lines on a Signature card. Listings with no entry above get a plain one. */
export function signatureCover(p: Property) {
  const own = COVERS[p.slug];
  const type = normalizePropertyType(p.property_type);
  const noun = /condo|apartment/i.test(type) ? "Condo" : type;
  const action =
    p.listing_type === "both"
      ? "Sale / Rent"
      : p.listing_type === "sale"
        ? "For Sale"
        : /hotel/i.test(type)
          ? "For Lease"
          : "For Rent";
  return {
    headline: own?.headline ?? noun,
    action: own?.sub ?? action,
    image: own?.image,
  };
}

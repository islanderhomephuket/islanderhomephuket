import { normalizePropertyType } from "./property-type-pages";
import type { Property } from "./types";

/**
 * Covers for the homepage's "Signature" cards: one clean photo and a two-line
 * headline, all set the same way, so a flyer and a phone photo read as one set.
 * Only that section uses them — galleries and other grids keep their own cover.
 */
const MEDIA = "https://img.islanderhomephuket.com";

interface SignatureCover {
  /** What it is, in a few words. "\n" breaks it onto a second big line. */
  headline: string;
  /** The small line, where "For Sale" / "For Rent" is not the thing to say. */
  sub?: string;
  /** A photo with no lettering on it, where the listing's own cover will not do. */
  image?: string;
}

const COVERS: Record<string, SignatureCover> = {
  // The six houses pinned to the front of Signature (see FEATURED_PINNED).
  "thalang-villa-13m": {
    headline: "Brand New\n4-Bed Villa",
    sub: "Bang Jo, Thalang",
  },
  "cherng-talay-courtyard-pool-villa-185m": {
    headline: "Courtyard\nPool Villa",
    sub: "6 Bed, Bang Tao",
  },
  "bangtao-pool-villa-19m": {
    // Sold with the tenant in place - the point of this one, and not something
    // a photo of the house can say. Cover picked by the user: photo 33, the
    // aerial. Note the folder is -195m, from when it was listed at 19.5M.
    headline: "Sale with\nTenant",
    sub: "120K Baht a Month",
    image: `${MEDIA}/bangtao-pool-villa-195m/33.jpg`,
  },
  "koh-kaew-pool-villa-109m": {
    headline: "Pool Villa\nnear BIS",
    sub: "Koh Kaew",
  },
  "rawai-new-rooftop-pool-villa-3-bed-12-9m": {
    // Living room onto the pool (user-picked style); photos replaced 2026-12-10, now v2/4.jpg.
    headline: "Rooftop\nPool Villa",
    sub: "Brand New, Rawai",
    image: `${MEDIA}/rawai-new-rooftop-pool-villa-3-bed-12-9m/v2/4.jpg`,
  },
  "thalang-new-modern-3-bed-pool-villa-12-9m": {
    headline: "Modern\n3-Bed Villa",
    sub: "Thalang, 280 sqm",
  },
  "chalong-nai-villas-4-bed-pool-villa-sale-16-99m": {
    // Its own cover is the pool with the villa behind it - nothing better in
    // the other 24, which are mostly empty rooms.
    headline: "4-Bed\nPool Villa",
    sub: "Brand New, Chalong",
  },
  "cherng-talay-marnik-pool-villa-1499m": {
    // Photo 6, the pool between the two wings. Photo 1 is the street elevation.
    headline: "Investment\nPool Villa",
    sub: "Tenant in Place, Marnik",
    image: `${MEDIA}/cherng-talay-marnik-pool-villa-1499m/6.jpg`,
  },
  "chalong-aceller-condo-sea-view-corner-resale-3-1m": {
    headline: "Sea View Condo",
    image: `${MEDIA}/chalong-aceller-condo-sea-view-corner-resale-3-1m/7.jpg`,
  },
  "kathu-dcondo-reef-short-term-condo-20k": {
    headline: "Short Term",
    // User 2026-12-26: free now until 12 Jan, then again after 10 Feb.
    sub: "Available Now – 12 Jan",
  },
  "annara-luxury-pool-villa-cherng-talay-bt08": {
    headline: "Stunning\nPool Villa",
    image: `${MEDIA}/annara-luxury-pool-villa-cherng-talay-bt08/2.jpg`,
  },
  "kamala-samsara-estate-villa-sara-6-bed-sea-view-pool-villa-1-5m-month": {
    headline: "Sea View\nPool Villa",
    sub: "Samsara Estate, Kamala",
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

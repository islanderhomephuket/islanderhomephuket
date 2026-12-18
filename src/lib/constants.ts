/** Static site configuration — brand, contacts, navigation, areas. */

export const SITE = {
  name: "Islander Home Phuket",
  shortName: "Islander Home",
  tagline: "Luxury Real Estate in Phuket",
  description:
    "Islander Home Phuket — curated luxury villas, condos and land for sale and rent across Phuket's most desirable areas. Sea-view estates, private-pool villas and trusted local expertise.",
  // Must be the host Vercel actually serves. The apex 308-redirects to www, so
  // pointing canonicals/sitemap at the apex made every URL Google fetched a redirect.
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.islanderhomephuket.com",
  email: "islanderhomephuket@gmail.com",
  phoneDisplay: "+66 65 959 4299",
  locale: "en_US",
} as const;

export const CONTACT = {
  whatsapp: "https://wa.me/66659594299",
  whatsappNumber: "+66 65 959 4299",
  line: "https://line.me/ti/p/7Cr_f-bvBX",
  lineId: "@islanderhome",
  facebook: "https://www.facebook.com/share/17zfFD16u2/?mibextid=wwXIfr",
  instagram: "https://www.instagram.com/islanderhomephuket",
  /**
   * The Google Business Profile, by its CID rather than the short link the
   * user had — a shortener can be repointed by whoever owns it, adds a hop,
   * and some corporate filters refuse the domain outright. This form opens
   * the same profile and cannot be changed from outside.
   */
  google: "https://www.google.com/maps?cid=16379099822377314691",
  /**
   * Straight into the write-a-review box for the same profile. Google keys
   * this flow on the place id (ChIJ...), not the CID the map link uses, so
   * the two URLs look unrelated and are both correct. A signed-in visitor
   * lands on the star picker; anyone else is asked to sign in first, which
   * is Google's doing and cannot be skipped.
   */
  googleReview:
    "https://search.google.com/local/writereview?placeid=ChIJzSEk4usvUDARg6l2HYJATuM",
  email: "islanderhomephuket@gmail.com",
} as const;

/** Pre-filled WhatsApp deep link with an optional message. */
export function whatsappLink(message?: string): string {
  const base = "https://wa.me/66659594299";
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const NAV_LINKS = [
  { label: "Buy", href: "/buy" },
  { label: "Rent", href: "/rent" },
  { label: "New List", href: "/newest" },
  { label: "Areas", href: "/areas" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
] as const;


/**
 * Hand-picked hero photography.
 *
 * Leave this array EMPTY and the hero falls back to the featured listings'
 * cover photos (self-updating as inventory changes). Put entries here to pin
 * specific images instead — drop the files in `public/hero/` and reference them
 * as `/hero/<file>.jpg`. `location`, `price` and `href` are optional; omit them
 * and the hero shows the photo with no caption.
 */
const MEDIA =
  "https://img.islanderhomephuket.com";

/** Serrena — the lakefront show villa at Manik (BTA-059), from its own shoot. */
const SERRENA = {
  title: "Lakefront Pool Villa — Manik, Cherng Talay",
  location: "Cherng Talay · Lakefront Villa",
  price: "From THB 48,500,000",
  href: "/properties/cherngtalay-lakefront-pool-villa-485m",
};

/**
 * Annara (BT08). No hero shoot of its own, so these come from the listing's
 * own gallery — only the frames that carry a full-bleed crop: the rest are
 * portrait, or show a workman, a parked truck and unlandscaped ground.
 */
const ANNARA = {
  title: "Annara — Tropical Modern Pool Villa, Cherng Talay",
  location: "Cherng Talay · Annara",
  price: "From THB 36,500,000",
  href: "/properties/annara-luxury-pool-villa-cherng-talay-bt08",
};

/**
 * The two villas alternate so both are seen inside the first rotation, and the
 * count stays at five: each slide also draws a thumbnail, and a sixth pushes
 * the rail into the search card beside it.
 */
export const HERO_SLIDES: {
  image: string;
  title: string;
  location?: string;
  price?: string;
  href?: string;
}[] = [
  { ...SERRENA, image: `${MEDIA}/hero/serrena-1.jpg` },
  { ...ANNARA, image: `${MEDIA}/annara-luxury-pool-villa-cherng-talay-bt08/2.jpg` },
  { ...SERRENA, image: `${MEDIA}/hero/serrena-2.jpg` },
  { ...ANNARA, image: `${MEDIA}/annara-luxury-pool-villa-cherng-talay-bt08/6.jpg` },
  { ...SERRENA, image: `${MEDIA}/hero/serrena-3.jpg` },
];

/**
 * Listings that lead "Signature properties", in this order.
 *
 * The grid is otherwise the featured listings newest first, which only ever
 * surfaces recent stock — an older listing cannot be shown without unfeaturing
 * everything added since. Pin its slug here instead. A slug that is not
 * featured, or no longer exists, is ignored.
 */
/**
 * Cards handed to each tab in the homepage's listings block.
 *
 * Eight, not six: the grid runs four across past 1920 px, and PropertyGrid's
 * `sixUpBelowWide` hides the last two below that — so a laptop gets a full
 * 3 + 3 and a wide monitor a full 4 + 4, with no half-empty row either way.
 *
 * It lives here, and not beside the component that uses it, because
 * `home-listing-tabs.tsx` is a client module: a plain constant exported from
 * one reaches a server component as a client reference, not as 8, and
 * `slice(0, thatReference)` silently returns an empty array — which took the
 * whole Signature section off the homepage when it was defined there.
 */
export const HOME_TAB_COUNT = 8;

export const FEATURED_PINNED: string[] = [
  // Six houses between 10.9M and 19M, in the user's own order (10/12/2026).
  // The ask was for the front of Signature to read as one set — family homes
  // in the band most buyers actually shop in — rather than a condo, a hotel
  // and a monthly rental sitting side by side. Their covers and headlines are
  // in lib/signature.ts.
  "thalang-villa-13m",
  "cherng-talay-courtyard-pool-villa-185m",
  "bangtao-pool-villa-19m",
  "koh-kaew-pool-villa-109m",
  "rawai-new-rooftop-pool-villa-3-bed-12-9m",
  "thalang-new-modern-3-bed-pool-villa-12-9m",
  // Added 10/12/2026, same ask: the row is now the eight pool villas in the band.
  // Nai Villas replaced RW-71, which went to draft the same afternoon.
  "chalong-nai-villas-4-bed-pool-villa-sale-16-99m",
  "cherng-talay-marnik-pool-villa-1499m",
];

export interface AreaInfo {
  slug: string;
  name: string;
  tagline: string;
  blurb: string;
  highlights: string[];
  /** Google Maps query for the embedded map. */
  mapQuery: string;
  coords: { lat: number; lng: number };
  image: string;
  /** Optional full-bleed marketing poster shown on the area card instead of the photo. */
  poster?: string;
}

export const AREAS: AreaInfo[] = [
  {
    slug: "koh-kaew",
    name: "Koh Kaew",
    tagline: "Connected, green & family-friendly",
    blurb:
      "A fast-growing residential hub on Phuket's east coast, Koh Kaew offers easy access to international schools, Central Floresta, marinas and the airport — making it a favourite for families and long-stay residents.",
    highlights: [
      "Near UWC & British International School",
      "Minutes to Boat Avenue & Central Floresta",
      "Excellent airport & town connectivity",
      "Modern pool villas & condominiums",
    ],
    mapQuery: "Koh Kaew, Phuket, Thailand",
    coords: { lat: 7.9335, lng: 98.3786 },
    image: "/listings/kk-lakeville-villa-08/7.jpg",
    poster: "/areas/koh-kaew.jpg",
  },
  {
    slug: "bang-tao",
    name: "Bang Tao",
    tagline: "Beachfront luxury & Laguna living",
    blurb:
      "Home to the famed Laguna Phuket and a sweeping 6km beach, Bang Tao is the island's premier luxury lifestyle destination — beach clubs, fine dining and world-class branded residences.",
    highlights: [
      "6km of golden Bang Tao Beach",
      "Laguna golf, resorts & beach clubs",
      "Boat Avenue & Porto de Phuket dining",
      "High rental yields & capital growth",
    ],
    mapQuery: "Bang Tao Beach, Phuket, Thailand",
    coords: { lat: 7.9989, lng: 98.2945 },
    image: "/properties/villa-1.webp",
    poster: "/areas/bang-tao.jpg",
  },
  {
    slug: "phuket-town",
    name: "Phuket Town",
    tagline: "Sino-Portuguese heritage & culture",
    blurb:
      "The island's vibrant cultural heart, Old Phuket Town blends colourful Sino-Portuguese shophouses, café culture and authentic Thai living with strong rental demand from professionals.",
    highlights: [
      "Historic Old Town & Sunday Walking Street",
      "Best local dining & cafés on the island",
      "Central to hospitals & government services",
      "Townhouses, shophouses & condos",
    ],
    mapQuery: "Phuket Town, Thailand",
    coords: { lat: 7.8804, lng: 98.3923 },
    image: "/properties/villa-3.webp",
    poster: "/areas/phuket-town.jpg",
  },
  {
    slug: "chalong",
    name: "Chalong",
    tagline: "Hillside views & island gateway",
    blurb:
      "Centred on Chalong Pier — the gateway to Phuket's southern islands — Chalong offers sweeping hillside sea views, great value pool villas and quick access to the south's best beaches.",
    highlights: [
      "Chalong Pier — gateway to the islands",
      "Big Buddha & hillside viewpoints",
      "Great-value private-pool villas",
      "Close to Rawai, Nai Harn & Kata",
    ],
    mapQuery: "Chalong, Phuket, Thailand",
    coords: { lat: 7.8462, lng: 98.3381 },
    image: "/listings/ch-songkhun-villa-07/6.jpg",
    poster: "/areas/chalong.jpg",
  },
  {
    slug: "rawai",
    name: "Rawai",
    tagline: "Bohemian seaside & expat haven",
    blurb:
      "A relaxed seaside community on the southern tip of the island, Rawai is loved by expats and digital nomads for its seafood markets, yoga studios and easy access to Phuket's most beautiful southern beaches.",
    highlights: [
      "Rawai & Nai Harn beaches",
      "Thriving expat & wellness community",
      "Fresh seafood markets & beach bars",
      "Sea-view villas & boutique condos",
    ],
    mapQuery: "Rawai Beach, Phuket, Thailand",
    coords: { lat: 7.7741, lng: 98.3245 },
    image: "/properties/villa-7.webp",
    poster: "/areas/rawai.jpg",
  },
  {
    slug: "thalang",
    name: "Thalang",
    tagline: "Nature, space & smart investment",
    blurb:
      "Covering Phuket's lush north, Thalang offers larger plots, nature reserves and proximity to the airport and Laguna — an emerging value play for buyers seeking space and long-term growth.",
    highlights: [
      "Spacious land plots & private estates",
      "Sirinat National Park & quiet beaches",
      "Close to the international airport",
      "Strong long-term capital appreciation",
    ],
    mapQuery: "Thalang District, Phuket, Thailand",
    coords: { lat: 8.0353, lng: 98.339 },
    image: "/properties/villa-8.webp",
    poster: "/areas/thalang.jpg",
  },
  {
    slug: "kathu",
    name: "Kathu",
    tagline: "Central, convenient & well connected",
    blurb:
      "Wedged between Phuket Town and Patong, Kathu is the island's practical centre — Central Floresta and Central Festival, international schools and the Loch Palm golf courses are all minutes away, and the beach is a ten-minute drive over the hill.",
    highlights: [
      "Minutes to Central Floresta & Central Festival",
      "Quick hill road to Patong Beach",
      "Loch Palm & Red Mountain golf",
      "Modern condominiums & family houses",
    ],
    mapQuery: "Kathu, Phuket, Thailand",
    coords: { lat: 7.911, lng: 98.332 },
    image: "/properties/villa-2.webp",
  },
  {
    slug: "patong",
    name: "Patong",
    tagline: "The island's beachfront city",
    blurb:
      "Phuket's most energetic beach town — a three-kilometre bay backed by hotels, restaurants and nightlife, with hillside condominiums above it taking in the whole sweep of the sea.",
    highlights: [
      "Patong Beach & Bangla Road",
      "Strong short-term rental demand",
      "Hillside sea-view apartments",
      "Everything within walking distance",
    ],
    mapQuery: "Patong Beach, Phuket, Thailand",
    coords: { lat: 7.8965, lng: 98.296 },
    image: "/properties/villa-4.webp",
  },
  {
    slug: "kata",
    name: "Kata",
    tagline: "Surf beach & laid-back living",
    blurb:
      "Two sheltered bays on the west coast with a long-standing surf and yoga community, good restaurants and a quieter, greener pace than the resort towns to the north.",
    highlights: [
      "Kata & Kata Noi beaches",
      "Surf season from May to October",
      "Hillside villas with sea views",
      "Close to Karon, Chalong & Rawai",
    ],
    mapQuery: "Kata Beach, Phuket, Thailand",
    coords: { lat: 7.818, lng: 98.298 },
    image: "/properties/villa-5.webp",
  },
  {
    slug: "karon",
    name: "Karon",
    tagline: "Wide sands & sea-view condos",
    blurb:
      "The island's longest west-coast beach, backed by a low-rise resort strip and a hillside of condominiums — a steady rental market with easy access to Kata and Patong.",
    highlights: [
      "Three kilometres of Karon Beach",
      "Sea-view condominium stock",
      "Reliable holiday rental demand",
      "Ten minutes to Patong & Kata",
    ],
    mapQuery: "Karon Beach, Phuket, Thailand",
    coords: { lat: 7.846, lng: 98.294 },
    image: "/properties/villa-6.webp",
  },
  {
    slug: "kamala",
    name: "Kamala",
    tagline: "Millionaire's Mile & quiet bays",
    blurb:
      "A calm family beach north of Patong, with the clifftop estates of Millionaire's Mile above it — one of Phuket's most exclusive addresses, yet still a working Thai village at heart.",
    highlights: [
      "Kamala Beach & Millionaire's Mile",
      "Quiet, family-friendly village",
      "Luxury sea-view villas & residences",
      "Fifteen minutes to Bang Tao & Patong",
    ],
    mapQuery: "Kamala Beach, Phuket, Thailand",
    coords: { lat: 7.954, lng: 98.283 },
    image: "/properties/villa-1.webp",
  },
];

export function getArea(slug: string): AreaInfo | undefined {
  return AREAS.find((a) => a.slug === slug);
}

export const PROPERTY_TYPES = [
  "Villa",
  "Condominium",
  "Townhouse",
  "House",
  "Apartment",
  "Land",
  // Commercial hotel leases (whole-building, sold by the room count rather than
  // the bedroom count). Added 2026-09-20 with the two Phuket lease listings.
  "Hotel",
  // Shophouses / commercial buildings for sale (PAT-008 Patong, 2026-12-11).
  "Commercial",
] as const;

export type PropertyType = (typeof PROPERTY_TYPES)[number];

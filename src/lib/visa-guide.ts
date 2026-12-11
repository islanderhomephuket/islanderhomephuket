import type { BlogPost } from "./types";

/**
 * The handful of things the visa guide shares with the rest of the site.
 *
 * The path lives here because five other places link to it and a typo in
 * one of them is a 404 nobody notices. The disclaimer lives here because the
 * guide prints it twice and it has to read identically both times — it is the
 * sentence that keeps a property page from reading like a visa promise.
 */

export const VISA_GUIDE_PATH = "/phuket-property-and-thailand-visa-guide";

/** Shown on the homepage band and twice on the guide. One wording, one place. */
export const VISA_DISCLAIMER =
  "Purchasing property in Thailand does not automatically grant a visa or the right to stay in Thailand.";

/**
 * Bump this whenever the figures are checked again. It is printed on the page:
 * on a subject that moved twice in two months, a reader deserves to know how
 * old the page is.
 */
export const VISA_GUIDE_REVIEWED = "11 December 2026";

export const VISA_GUIDE_PHOTO =
  "https://img.islanderhomephuket.com/cherngtalay-lakefront-pool-villa-485m/2.jpg";

/**
 * The guide, shaped like a journal post so it can sit in the "Insights &
 * island guides" row on the homepage (owner, 11/12/2026). It is a page, not
 * a post — `BlogCard` takes an `href` so the card points at its own route.
 */
export const VISA_GUIDE_CARD: BlogPost = {
  id: "visa-guide",
  slug: "phuket-property-and-thailand-visa-guide",
  title: "Buying property in Phuket: your visa options explained",
  excerpt:
    "The THB 3 million property investment route, what qualifies and what does not, and how LTR, Thailand Privilege, retirement and DTV differ. Owning property does not grant a visa — here is what does.",
  content: "",
  cover_image: VISA_GUIDE_PHOTO,
  author: "Islander Home Phuket",
  tags: ["Guide", "Visas"],
  published: true,
  published_at: "2026-12-11",
  created_at: "2026-12-11",
  updated_at: "2026-12-11",
};

import type { MetadataRoute } from "next";
import { SITE } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  const base = SITE.url.replace(/\/$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // /saved renders from the visitor's own localStorage: there is nothing
      // on it for a crawler to see.
      disallow: ["/admin", "/api", "/saved"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}

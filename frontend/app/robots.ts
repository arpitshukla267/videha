import type { MetadataRoute } from "next";
import { base, indexSite } from "../lib/routes";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: indexSite ? "/" : undefined,
      disallow: indexSite
        ? [
            "/api/",
            "/admin",
            "/confirmation/",
            "/account",
            "/quotes",
            "/track",
            "/cart",
            "/checkout",
          ]
        : ["/"],
    },
    sitemap: base + "/sitemap.xml",
  };
}

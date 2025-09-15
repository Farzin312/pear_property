// app/robots.ts
import type { MetadataRoute } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_URL?.replace(/\/+$/, "") ||
  "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          // API & authenticated areas
          "/api/",
          "/dashboard/",
          "/account/",
          "/settings/",
          "/messages/",
          "/conversations/",
          "/favorites/",

          // Avoid crawl traps / infinite facets
          "/properties/search",
          "/search",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

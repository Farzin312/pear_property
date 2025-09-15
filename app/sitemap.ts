// app/sitemap.ts
import type { MetadataRoute } from "next";

// Prefer NEXT_PUBLIC_SITE_URL; fall back to SITE_URL; final fallback is a dummy.
const SITE_URL =
  process.env.NEXT_PUBLIC_URL?.replace(/\/+$/, "") ||
  "http://localhost:3000";

// List the public routes you want indexed.
// Add or remove as needed (keep paths canonical).
const STATIC_ROUTES: Array<{
  path: string;
  changeFrequency?: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority?: number;
}> = [
  { path: "/", changeFrequency: "daily", priority: 1.0 },
  { path: "/properties", changeFrequency: "hourly", priority: 0.9 },
  { path: "/about", changeFrequency: "monthly", priority: 0.5 },
  { path: "/pricing", changeFrequency: "monthly", priority: 0.6 },
  // Add any SEO landing pages you want indexed:
  // { path: "/ny/new-york", changeFrequency: "weekly", priority: 0.8 },
];

export const revalidate = 60 * 60; // regenerate sitemap at most hourly (server-only)

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  return STATIC_ROUTES.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency ?? "weekly",
    priority: r.priority ?? 0.5,
  }));
}

/**
 * Notes:
 * 1) Make sure your production .env sets NEXT_PUBLIC_SITE_URL to your canonical origin,
 *    e.g. NEXT_PUBLIC_SITE_URL=https://propertypear.com  (no trailing slash).
 * 2) If you prefer, you can also set metadataBase in app/layout.tsx so relative URLs auto-resolve:
 *    export const metadata = { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL!) }
 * 3) If you later want property pages included without DB calls here,
 *    you can generate a static list during build (e.g., from a JSON file) and append to STATIC_ROUTES.
 */

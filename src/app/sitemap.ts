import type { MetadataRoute } from "next"
import { USE_CASES } from "@/lib/gallery"

/**
 * The sitemap (Stage 9, Growth): the editor, the gallery, and one page
 * per use case, so search engines find them without running the app.
 * The host comes from the deployment; set NEXT_PUBLIC_SITE_URL when
 * the public domain differs from the default.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://paperlume.vercel.app").replace(/\/$/, "")
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/templates`, changeFrequency: "weekly", priority: 0.9 },
    ...USE_CASES.map((u) => ({
      url: `${base}/maker/${u.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ]
}

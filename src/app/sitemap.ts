import type { MetadataRoute } from "next";

const BASE = "https://adventcurve.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${BASE}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/docs`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/feedback`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
  ];
}

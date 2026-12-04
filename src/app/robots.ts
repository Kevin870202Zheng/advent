import type { MetadataRoute } from "next";

const BASE = "https://adventcurve.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/events"],
        disallow: ["/api/", "/review"],
      },
      {
        userAgent: [
          "GPTBot", "OAI-SearchBot", "ClaudeBot", "Claude-Web",
          "PerplexityBot", "Google-Extended", "CCBot", "Applebot-Extended",
        ],
        allow: ["/", "/api/events"],
        disallow: ["/api/ingest", "/api/review", "/api/comments"],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
    host: BASE,
  };
}

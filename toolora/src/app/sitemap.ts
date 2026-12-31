import type { MetadataRoute } from "next";

const siteUrl = "https://toolora-preview.pages.dev";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: "/", priority: 1, changeFrequency: "weekly" as const },
    { path: "/pdf-tools/", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/merge-pdf/", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/split-pdf/", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/rotate-pdf/", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/organize-pdf/", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/delete-pdf-pages/", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/watermark-pdf/", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/page-numbers/", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/pdf-to-image/", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/image-to-pdf/", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/privacy/", priority: 0.4, changeFrequency: "yearly" as const },
    { path: "/terms/", priority: 0.4, changeFrequency: "yearly" as const },
  ];

  return routes.map((route) => ({
    url: new URL(route.path, siteUrl).toString(),
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}

import type { MetadataRoute } from "next";
import {
  getPublishedProducts,
  getPublishedProjects,
  getPublishedServiceCategories,
} from "@/server/services/public-content.service";
import { SITE_URL } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = [
    "",
    "/products",
    "/services",
    "/projects",
    "/growth",
    "/about",
    "/feedback",
    "/contact",
    "/legal/terms",
    "/legal/privacy",
    "/legal/cookies",
  ];

  const [products, projects, serviceCats] = await Promise.all([
    getPublishedProducts("en"),
    getPublishedProjects("en"),
    getPublishedServiceCategories("en"),
  ]);

  const dynamicPaths = [
    ...products.map((p) => `/products/${p.slug}`),
    ...projects.map((p) => `/projects/${p.slug}`),
    ...serviceCats.flatMap((c) => c.services.map((s) => `/services/${s.slug}`)),
  ];

  const allPaths = [...staticPaths, ...dynamicPaths];

  return allPaths.flatMap((p) =>
    (["en", "si"] as const).map((locale) => ({
      url: `${SITE_URL}/${locale}${p}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: p === "" ? 1.0 : 0.8,
      alternates: {
        languages: {
          en: `${SITE_URL}/en${p}`,
          si: `${SITE_URL}/si${p}`,
          "x-default": `${SITE_URL}/en${p}`,
        },
      },
    }))
  );
}

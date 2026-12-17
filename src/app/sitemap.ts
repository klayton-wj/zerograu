import type { MetadataRoute } from "next";
import { buildProducts, SITE_URL } from "@/lib/catalog-build";
import { DEMO_CATEGORIES, imageUrl } from "@/lib/catalog";
import { BRANDS } from "@/lib/brands";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const products = await buildProducts();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/produtos/`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/revenda/`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/trocas/`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/privacidade/`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    ...DEMO_CATEGORIES.map((c) => ({ url: `${SITE_URL}/categoria/${c.slug}/`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.85 })),
    ...BRANDS.filter((b) => products.some((p) => p.brands?.slug === b.slug))
      .map((b) => ({ url: `${SITE_URL}/marca/${b.slug}/`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({
      url: `${SITE_URL}/produto/${p.slug}/`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8,
      // Imagens no mapa do site: ajudam os produtos a aparecerem no Google Imagens
      images: p.images.map((i) => imageUrl(i)).filter((u): u is string => !!u).map((u) => (/^https?:/.test(u) ? u : `${SITE_URL}${u.replace(process.env.NEXT_PUBLIC_BASE_PATH || "", "")}`)),
    })),
  ];
}

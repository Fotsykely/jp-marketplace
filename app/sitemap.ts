import { cacheLife } from "next/cache";
import type { MetadataRoute } from "next";

import { getConfig } from "@/infrastructure/config";
import { getCategoryCatalog, getLatestItems } from "@/infrastructure/container/catalog";
import { loadOrNull } from "@/lib/load-or-null";

const MAX_ITEMS = 100;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  // Régénéré toutes les heures, y compris quand l'API était injoignable à la génération précédente.
  cacheLife("hours");

  const { siteUrl } = getConfig();
  // Une API indisponible ne doit ni casser le build ni vider le sitemap : on retombe sur les pages statiques.
  const [catalog, latest] = await Promise.all([
    loadOrNull(getCategoryCatalog),
    loadOrNull(() => getLatestItems(MAX_ITEMS)),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/catalogue`, changeFrequency: "hourly", priority: 0.9 },
  ];

  const categoryPages: MetadataRoute.Sitemap = (catalog?.flat ?? []).map((category) => ({
    url: `${siteUrl}/catalogue?categorie=${category.slug}`,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  const itemPages: MetadataRoute.Sitemap = (latest?.items ?? [])
    .filter((item) => item.status === "Available")
    .map((item) => ({
      url: `${siteUrl}/articles/${item.id}`,
      lastModified: item.createdAt,
      changeFrequency: "weekly",
      priority: 0.6,
    }));

  return [...staticPages, ...categoryPages, ...itemPages];
}

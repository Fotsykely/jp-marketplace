import { cacheLife, cacheTag } from "next/cache";
import type { MetadataRoute } from "next";

import { getConfig } from "@/infrastructure/config";
import { MAX_PAGE_SIZE } from "@/domain/shared/pagination";
import type { ShopListEntry } from "@/domain/shops/shop";
import { getCategoryCatalog, getLatestItems } from "@/infrastructure/container/catalog";
import { listPublicShops } from "@/infrastructure/container/shops";
import { loadOrNull } from "@/lib/load-or-null";

const MAX_ITEMS = 100;
/** Vitrines listées au plus : 10 pages de 100, largement de quoi tenir sous la limite de 50 000 adresses d'un sitemap. */
const MAX_SHOP_PAGES = 10;

/** Toutes les vitrines actives, page par page (l'API les pagine). S'arrête à la dernière page ou au plafond. */
async function listActiveShops(): Promise<ShopListEntry[]> {
  const shops: ShopListEntry[] = [];
  for (let page = 1; page <= MAX_SHOP_PAGES; page++) {
    const result = await listPublicShops.execute({ page, pageSize: MAX_PAGE_SIZE });
    shops.push(...result.items);
    if (shops.length >= result.totalCount || result.items.length === 0) break;
  }
  return shops;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  // Régénéré toutes les heures, y compris quand l'API était injoignable à la génération précédente.
  cacheLife("hours");
  // Une vitrine mise en pause, supprimée ou renommée sort du sitemap sans attendre l'heure.
  cacheTag("shops");

  const { siteUrl } = getConfig();
  // Une API indisponible ne doit ni casser le build ni vider le sitemap : on retombe sur les pages statiques.
  const [catalog, latest, shops] = await Promise.all([
    loadOrNull(getCategoryCatalog),
    loadOrNull(() => getLatestItems(MAX_ITEMS)),
    loadOrNull(listActiveShops),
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

  const shopPages: MetadataRoute.Sitemap = (shops ?? []).map((shop) => ({
    url: `${siteUrl}/b/${shop.slug}`,
    lastModified: shop.updatedAt,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  return [...staticPages, ...categoryPages, ...shopPages, ...itemPages];
}

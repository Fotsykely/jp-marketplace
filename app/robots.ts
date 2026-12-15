import type { MetadataRoute } from "next";

import { getConfig } from "@/infrastructure/config";

export default function robots(): MetadataRoute.Robots {
  const { siteUrl } = getConfig();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Espaces privés : de toute façon derrière une connexion, et déjà en `noindex`.
        disallow: ["/compte/", "/vendre", "/bienvenue", "/connexion", "/inscription", "/checkout/", "/articles/*/modifier"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

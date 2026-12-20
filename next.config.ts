import type { NextConfig } from "next";

const apiOrigin = new URL(process.env.API_BASE_URL ?? "http://localhost:5088");
const isProduction = process.env.NODE_ENV === "production";

// Adresse publique des photos quand elles sont sur un bucket (Cloudflare R2), ex. https://images.exemple.com.
// Absente en local : les photos viennent alors de /uploads sur l'API.
const photosOrigin = process.env.PHOTOS_BASE_URL ? new URL(process.env.PHOTOS_BASE_URL) : null;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      {
        protocol: apiOrigin.protocol === "https:" ? "https" : "http",
        hostname: apiOrigin.hostname,
        port: apiOrigin.port,
        pathname: "/uploads/**",
      },
      ...(photosOrigin
        ? [
            {
              protocol: photosOrigin.protocol === "https:" ? ("https" as const) : ("http" as const),
              hostname: photosOrigin.hostname,
              port: photosOrigin.port,
              pathname: "/**",
            },
          ]
        : []),
      // Photos du jeu de données de démonstration de l'API.
      { protocol: "https", hostname: "picsum.photos", pathname: "/**" },
    ],
    // L'API locale répond sur localhost (IP de bouclage), que l'optimiseur d'images
    // refuse par défaut (protection SSRF). Autorisé hors production uniquement.
    dangerouslyAllowLocalIP: !isProduction,
  },
  experimental: {
    // 5 Mo par photo côté API + marge pour l'enveloppe multipart.
    serverActions: { bodySizeLimit: "6mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

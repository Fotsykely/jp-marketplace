import type { Metadata, Viewport } from "next";
import { Space_Grotesk } from "next/font/google";
import { Suspense } from "react";

import { Toaster } from "@/components/ui/sonner";
import { getConfig } from "@/infrastructure/config";
import { EmailConfirmationBanner } from "./_components/email-confirmation-banner";
import { SiteFooter } from "./_components/site-footer";
import { SiteHeader } from "./_components/site-header";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const SITE_DESCRIPTION =
  "Achète et vends des vêtements de seconde main entre particuliers. Fais une offre, réserve, paie en ligne.";

export const metadata: Metadata = {
  metadataBase: new URL(getConfig().siteUrl),
  title: { default: "JP Marketplace — Donne une 2e vie à tes vêtements", template: "%s · JP Marketplace" },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "JP Marketplace",
    title: "JP Marketplace — Donne une 2e vie à tes vêtements",
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = { themeColor: "#FFD400" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={spaceGrotesk.variable}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:border-2 focus:border-ink focus:bg-brand focus:px-4 focus:py-2 focus:font-bold"
        >
          Aller au contenu
        </a>
        <SiteHeader />
        <Suspense fallback={null}>
          <EmailConfirmationBanner />
        </Suspense>
        <main id="contenu" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <Toaster />
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Paiement annulé", robots: { index: false, follow: false } };

export default function CheckoutCancelPage() {
  return (
    <div className="page-container flex flex-col items-start gap-5 py-16 md:py-24">
      <XCircle aria-hidden="true" className="size-14" />
      <h1 className="text-4xl font-bold uppercase tracking-tight md:text-6xl">Paiement annulé.</h1>
      <p className="max-w-xl text-lg text-muted-fg">
        Rien n&apos;a été débité. Ton article reste réservé pendant 48 h après l&apos;acceptation de ton offre :
        tu peux reprendre le paiement depuis « Mes offres ».
      </p>
      <Button asChild size="lg">
        <Link href="/compte/offres">Retour à mes offres</Link>
      </Button>
    </div>
  );
}

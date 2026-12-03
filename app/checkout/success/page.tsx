import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Paiement reçu", robots: { index: false, follow: false } };

export default function CheckoutSuccessPage() {
  return (
    <div className="page-container flex flex-col items-start gap-5 py-16 md:py-24">
      <CheckCircle2 aria-hidden="true" className="size-14" />
      <h1 className="text-4xl font-bold uppercase tracking-tight md:text-6xl">Merci, c&apos;est payé&nbsp;!</h1>
      <p className="max-w-xl text-lg text-muted-fg">
        Ton paiement a bien été transmis. L&apos;article passe en « vendu » dès que Stripe le confirme, ce qui peut
        prendre quelques secondes.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link href="/compte/offres">Voir mes offres</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/catalogue">Continuer mes achats</Link>
        </Button>
      </div>
    </div>
  );
}

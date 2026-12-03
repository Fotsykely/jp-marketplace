import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ItemDetail } from "@/domain/items/item";

export function GuestPanel({ item }: { item: ItemDetail }) {
  if (item.status !== "Available") {
    return <StatusNotice status={item.status} />;
  }

  const next = encodeURIComponent(`/articles/${item.id}`);
  return (
    <Card className="flex flex-col gap-4 bg-brand-soft p-5">
      <p className="text-lg font-bold">Un coup de cœur ? Connecte-toi pour faire une offre ou ajouter aux favoris.</p>
      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href={`/connexion?next=${next}`}>Se connecter</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={`/inscription?next=${next}`}>Créer un compte</Link>
        </Button>
      </div>
    </Card>
  );
}

export function StatusNotice({ status }: { status: ItemDetail["status"] }) {
  const message =
    status === "Sold"
      ? "Cet article a été vendu."
      : "Cet article est réservé par un acheteur. Il redeviendra disponible si le paiement n'a pas lieu sous 48 h.";
  return (
    <p role="status" className="border-2 border-ink bg-muted p-4 text-base font-bold">
      {message}
    </p>
  );
}

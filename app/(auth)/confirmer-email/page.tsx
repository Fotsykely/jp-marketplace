import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { AuthShell } from "../_components/auth-shell";
import { ConfirmEmailForm } from "../_components/confirm-email-form";
import { accountLinkSchema, INVALID_CONFIRMATION_LINK_MESSAGE } from "../schemas";

export const metadata: Metadata = {
  title: "Confirmer mon adresse e-mail",
  robots: { index: false, follow: false },
  // L'adresse contient le jeton du lien : elle ne doit jamais partir dans l'en-tête Referer d'un lien sortant.
  referrer: "no-referrer",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default function ConfirmEmailPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<ConfirmEmailSkeleton />}>
      <ConfirmEmailContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ConfirmEmailContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const link = accountLinkSchema.safeParse({ uid: first(params.uid), token: first(params.token) });

  return (
    <AuthShell
      title="Confirme ton adresse"
      intro={link.success ? "Un dernier clic pour vérifier que cette adresse e-mail est bien la tienne." : undefined}
      footer={
        <Link href="/" className="font-bold underline underline-offset-4">
          Retour à l&apos;accueil
        </Link>
      }
    >
      {link.success ? (
        <ConfirmEmailForm uid={link.data.uid} token={link.data.token} />
      ) : (
        <p role="alert" className="border-2 border-danger bg-paper p-3 text-sm font-bold text-danger">
          {INVALID_CONFIRMATION_LINK_MESSAGE}
        </p>
      )}
    </AuthShell>
  );
}

function ConfirmEmailSkeleton() {
  return (
    <div className="page-container py-10 md:py-16">
      <Skeleton className="mx-auto h-72 w-full max-w-md" />
    </div>
  );
}

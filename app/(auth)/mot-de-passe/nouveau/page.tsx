import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { AuthShell } from "../../_components/auth-shell";
import { ResetPasswordForm } from "../../_components/reset-password-form";
import { INVALID_RESET_LINK_MESSAGE, accountLinkSchema } from "../../schemas";

export const metadata: Metadata = {
  title: "Nouveau mot de passe",
  robots: { index: false, follow: false },
  // L'adresse contient le jeton du lien : elle ne doit jamais partir dans l'en-tête Referer d'un lien sortant.
  referrer: "no-referrer",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default function NewPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<NewPasswordSkeleton />}>
      <NewPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}

async function NewPasswordContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const link = accountLinkSchema.safeParse({ uid: first(params.uid), token: first(params.token) });

  return (
    <AuthShell
      title="Nouveau mot de passe"
      intro={link.success ? "Choisis un mot de passe que tu n'utilises nulle part ailleurs." : undefined}
      footer={
        <>
          {link.success ? "Lien expiré ? " : null}
          <Link href="/mot-de-passe-oublie" className="font-bold underline underline-offset-4">
            Demander un nouveau lien
          </Link>
        </>
      }
    >
      {link.success ? (
        <ResetPasswordForm uid={link.data.uid} token={link.data.token} />
      ) : (
        <p role="alert" className="border-2 border-danger bg-paper p-3 text-sm font-bold text-danger">
          {INVALID_RESET_LINK_MESSAGE}
        </p>
      )}
    </AuthShell>
  );
}

function NewPasswordSkeleton() {
  return (
    <div className="page-container py-10 md:py-16">
      <Skeleton className="mx-auto h-96 w-full max-w-md" />
    </div>
  );
}

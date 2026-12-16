import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { getSession } from "@/lib/current-user";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { AuthShell } from "../_components/auth-shell";
import { GoogleSignIn } from "../_components/google-sign-in";
import { LoginForm } from "../_components/login-form";

export const metadata: Metadata = {
  title: "Connexion",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<LoginSkeleton />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const next = safeRedirectPath(first(params.next));
  if (await getSession()) redirect(next);

  const expired = first(params.expired) === "1";
  const passwordChanged = first(params.reset) === "1";
  const googleError = first(params.error);
  const registerHref = next === "/" ? "/inscription" : `/inscription?next=${encodeURIComponent(next)}`;

  return (
    <AuthShell
      title="Connexion"
      intro={
        expired ? (
          <span role="status" className="font-bold text-ink">
            Ta session a expiré, reconnecte-toi pour continuer.
          </span>
        ) : googleError === "google" || googleError === "google_cancelled" ? (
          <span role="alert" className="font-bold text-danger">
            {googleError === "google_cancelled"
              ? "Connexion avec Google annulée."
              : "La connexion avec Google a échoué. Réessaie, ou connecte-toi avec ton e-mail."}
          </span>
        ) : passwordChanged ? (
          <span role="status" className="font-bold text-ink">
            Mot de passe modifié. Connecte-toi avec le nouveau.
          </span>
        ) : (
          "Retrouve tes annonces, tes offres et tes favoris."
        )
      }
      footer={
        <>
          Pas encore de compte ?{" "}
          <Link href={registerHref} className="font-bold underline underline-offset-4">
            Créer un compte
          </Link>
        </>
      }
    >
      <LoginForm next={next} />
      <GoogleSignIn next={next} />
    </AuthShell>
  );
}

function LoginSkeleton() {
  return (
    <div className="page-container py-10 md:py-16">
      <Skeleton className="mx-auto h-96 w-full max-w-md" />
    </div>
  );
}

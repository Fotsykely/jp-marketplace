import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { readPendingSignup } from "@/infrastructure/google/flow-cookies";
import { AuthShell } from "../../_components/auth-shell";
import { GoogleSignUpForm } from "../../_components/google-sign-up-form";

export const metadata: Metadata = {
  title: "Choisis ton pseudo",
  robots: { index: false, follow: false },
};

export default function GoogleSignUpPage() {
  return (
    <Suspense fallback={<GoogleSignUpSkeleton />}>
      <GoogleSignUpContent />
    </Suspense>
  );
}

async function GoogleSignUpContent() {
  // Sans le jeton gardé au retour de Google (ou après 10 minutes), il n'y a rien à finir ici
  const pending = await readPendingSignup();
  if (!pending) redirect("/connexion?error=google");

  return (
    <AuthShell
      title="Choisis ton pseudo"
      intro="Dernière étape : ton compte Google est reconnu, il ne manque que le nom sous lequel tu vendras et achèteras."
      footer={
        <>
          Pas envie ?{" "}
          <Link href="/connexion" className="font-bold underline underline-offset-4">
            Revenir à la connexion
          </Link>
        </>
      }
    >
      <GoogleSignUpForm suggestedUserName={pending.suggestedUserName} />
    </AuthShell>
  );
}

function GoogleSignUpSkeleton() {
  return (
    <div className="page-container py-10 md:py-16">
      <Skeleton className="mx-auto h-80 w-full max-w-md" />
    </div>
  );
}

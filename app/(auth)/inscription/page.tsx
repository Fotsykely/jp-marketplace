import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { getSession } from "@/lib/current-user";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { AuthShell } from "../_components/auth-shell";
import { GoogleSignIn } from "../_components/google-sign-in";
import { RegisterForm } from "../_components/register-form";

export const metadata: Metadata = {
  title: "Créer un compte",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default function RegisterPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<RegisterSkeleton />}>
      <RegisterContent searchParams={searchParams} />
    </Suspense>
  );
}

async function RegisterContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const next = safeRedirectPath(first(params.next));
  if (await getSession()) redirect(next);

  const loginHref = next === "/" ? "/connexion" : `/connexion?next=${encodeURIComponent(next)}`;

  return (
    <AuthShell
      title="Créer un compte"
      intro="Gratuit, et tu peux acheter comme vendre avec le même compte."
      footer={
        <>
          Déjà inscrit ?{" "}
          <Link href={loginHref} className="font-bold underline underline-offset-4">
            Se connecter
          </Link>
        </>
      }
    >
      <RegisterForm next={next} />
      <GoogleSignIn next={next} />
    </AuthShell>
  );
}

function RegisterSkeleton() {
  return (
    <div className="page-container py-10 md:py-16">
      <Skeleton className="mx-auto h-[34rem] w-full max-w-md" />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

import { AuthShell } from "../_components/auth-shell";
import { ForgotPasswordForm } from "../_components/forgot-password-form";

export const metadata: Metadata = {
  title: "Mot de passe oublié",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Mot de passe oublié"
      intro="Saisis l'adresse e-mail de ton compte : on t'envoie un lien pour choisir un nouveau mot de passe."
      footer={
        <>
          Tu t&apos;en souviens ?{" "}
          <Link href="/connexion" className="font-bold underline underline-offset-4">
            Se connecter
          </Link>
        </>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}

import Link from "next/link";

import { getSession } from "@/lib/current-user";
import { MobileNav } from "./mobile-nav";
import { UserDropdown } from "./user-dropdown";

/** Partie du header qui dépend de la session (cookie) : doit rester sous <Suspense>. */
export async function HeaderSession() {
  const session = await getSession();
  const user = session ? { userName: session.user.userName } : null;

  return (
    <>
      <div className="hidden items-center gap-2 md:flex">
        {user ? (
          <UserDropdown userName={user.userName} />
        ) : (
          <>
            <Link
              href="/connexion"
              className="inline-flex h-11 items-center border-2 border-paper px-4 text-sm font-bold uppercase tracking-wide hover:bg-paper hover:text-ink"
            >
              Connexion
            </Link>
          </>
        )}
      </div>
      <MobileNav user={user} />
    </>
  );
}

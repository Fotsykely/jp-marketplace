"use client";

import Link from "next/link";
import { useState } from "react";
import {
  HandCoins,
  Heart,
  LogIn,
  LogOut,
  Menu,
  Package,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tag,
  UserPlus,
} from "lucide-react";

import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { logoutAction } from "../(auth)/actions";
import { SearchForm } from "./search-form";

const linkClass =
  "flex min-h-11 items-center gap-3 border-2 border-transparent px-3 text-base font-bold uppercase tracking-wide hover:border-ink hover:bg-brand [&_svg]:size-5";

export function MobileNav({ user }: { user: { userName: string } | null }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="md:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          aria-label="Ouvrir le menu"
          className="inline-flex size-11 items-center justify-center border-2 border-paper hover:bg-paper hover:text-ink"
        >
          <Menu aria-hidden="true" className="size-5" />
        </SheetTrigger>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>Menu</SheetTitle>
          </SheetHeader>
          <SearchForm id="recherche-mobile" />
          <nav aria-label="Menu mobile" className="flex flex-col gap-1">
            <SheetClose asChild>
              <Link href="/catalogue" className={linkClass}>
                <Store aria-hidden="true" /> Catalogue
              </Link>
            </SheetClose>
            {user ? (
              <>
                <p className="mt-3 px-3 text-sm text-muted-fg">Connecté en tant que {user.userName}</p>
                <SheetClose asChild>
                  <Link href="/compte/annonces" className={linkClass}>
                    <Tag aria-hidden="true" /> Mes annonces
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/compte/boutiques" className={linkClass}>
                    <ShoppingBag aria-hidden="true" /> Mes boutiques
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/compte/favoris" className={linkClass}>
                    <Heart aria-hidden="true" /> Mes favoris
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/compte/ventes" className={linkClass}>
                    <HandCoins aria-hidden="true" /> Mes ventes
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/compte/offres" className={linkClass}>
                    <Package aria-hidden="true" /> Mes achats
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/compte/coordonnees" className={linkClass}>
                    <Phone aria-hidden="true" /> Mes coordonnées
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/compte/securite" className={linkClass}>
                    <ShieldCheck aria-hidden="true" /> Sécurité
                  </Link>
                </SheetClose>
                <form action={logoutAction} onSubmit={close}>
                  <button type="submit" className={`${linkClass} w-full`}>
                    <LogOut aria-hidden="true" /> Déconnexion
                  </button>
                </form>
              </>
            ) : (
              <>
                <SheetClose asChild>
                  <Link href="/connexion" className={linkClass}>
                    <LogIn aria-hidden="true" /> Connexion
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/inscription" className={linkClass}>
                    <UserPlus aria-hidden="true" /> Créer un compte
                  </Link>
                </SheetClose>
              </>
            )}
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  );
}

"use client";

import Link from "next/link";
import { HandCoins, Heart, LogOut, Package, Phone, ShieldCheck, ShoppingBag, Tag } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logoutAction } from "../(auth)/actions";

export function UserDropdown({ userName }: { userName: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="inline-flex h-11 items-center gap-2 border-2 border-paper px-3 text-sm font-bold uppercase tracking-wide hover:bg-paper hover:text-ink data-[state=open]:bg-paper data-[state=open]:text-ink"
        aria-label={`Menu de ${userName}`}
      >
        <span
          aria-hidden="true"
          className="inline-flex size-6 items-center justify-center bg-brand text-xs text-ink"
        >
          {userName.charAt(0).toUpperCase()}
        </span>
        <span className="max-w-28 truncate">{userName}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Connecté en tant que {userName}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/compte/annonces">
            <Tag aria-hidden="true" /> Mes annonces
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/compte/boutiques">
            <ShoppingBag aria-hidden="true" /> Mes boutiques
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/compte/favoris">
            <Heart aria-hidden="true" /> Mes favoris
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/compte/ventes">
            <HandCoins aria-hidden="true" /> Mes ventes
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/compte/offres">
            <Package aria-hidden="true" /> Mes achats
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/compte/coordonnees">
            <Phone aria-hidden="true" /> Mes coordonnées
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/compte/securite">
            <ShieldCheck aria-hidden="true" /> Sécurité
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <form action={logoutAction}>
          <DropdownMenuItem asChild>
            <button type="submit" className="w-full">
              <LogOut aria-hidden="true" /> Déconnexion
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

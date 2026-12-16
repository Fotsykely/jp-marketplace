import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowRight, Camera, HandCoins, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ItemGrid, ItemGridSkeleton } from "@/components/item/item-grid";
import { SectionHeading } from "@/components/item/section-heading";
import { InlineError } from "@/components/ui/inline-error";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategoryCatalog, getLatestItems } from "@/infrastructure/container/catalog";
import { loadOrNull } from "@/lib/load-or-null";

const HOME_ITEMS_COUNT = 8;

const HERO_STICKERS = ["Offres libres", "Réservé 48 h", "Paiement à la remise"] as const;

const STEPS = [
  {
    icon: Camera,
    title: "Publie",
    text: "Ajoute jusqu'à 8 photos, un prix et un état. C'est en ligne en deux minutes.",
  },
  {
    icon: HandCoins,
    title: "Négocie",
    text: "L'acheteur réserve au prix affiché ou propose le sien. Tu acceptes, refuses ou réponds par un autre prix.",
  },
  {
    icon: ShieldCheck,
    title: "Remets",
    text: "L'article est bloqué 48 h pour l'acheteur. Vous échangez vos numéros, et il paie à la remise.",
  },
] as const;

export default function HomePage() {
  return (
    <>
      <section className="border-b-2 border-ink bg-brand">
        <div className="page-container grid gap-10 py-12 md:py-20 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div className="flex flex-col items-start gap-6">
            <h1 className="text-[clamp(2.5rem,7vw,5rem)] leading-[0.95] font-bold uppercase tracking-tight">
              Donne une <span className="bg-ink px-2 text-brand">2e vie</span> à tes vêtements.
            </h1>
            <p className="max-w-xl text-lg font-medium md:text-xl">
              Achète et vends de la seconde main entre particuliers. Réserve au prix affiché ou fais ton offre, puis paie à la remise.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="dark" size="lg">
                <Link href="/vendre">
                  Vendre un article <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/catalogue">Parcourir le catalogue</Link>
              </Button>
            </div>
          </div>
          <ul className="flex flex-wrap gap-3 lg:flex-col lg:items-start lg:pl-8">
            {HERO_STICKERS.map((sticker, index) => (
              <li
                key={sticker}
                className={`border-2 border-ink bg-paper px-4 py-2 text-lg font-bold uppercase tracking-wide shadow-brutal ${
                  index === 1 ? "lg:ml-10 lg:rotate-2" : index === 2 ? "lg:ml-4 lg:-rotate-2" : "lg:-rotate-1"
                }`}
              >
                {sticker}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="titre-categories" className="page-container pt-12 md:pt-16">
        <SectionHeading id="titre-categories" title="Parcourir par catégorie" />
        <Suspense fallback={<CategoriesSkeleton />}>
          <CategoryBlocks />
        </Suspense>
      </section>

      <section aria-labelledby="titre-nouveautes" className="page-container pt-12 md:pt-16">
        <SectionHeading
          id="titre-nouveautes"
          title="Dernières annonces"
          action={
            <Link href="/catalogue" className="inline-flex min-h-11 items-center gap-1 font-bold underline underline-offset-4">
              Tout voir <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          }
        />
        <Suspense fallback={<ItemGridSkeleton count={HOME_ITEMS_COUNT} />}>
          <LatestItems />
        </Suspense>
      </section>

      <section id="comment-ca-marche" className="page-container pt-12 md:pt-16">
        <SectionHeading title="Comment ça marche" />
        <ol className="grid gap-6 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="flex flex-col gap-3 border-2 border-ink bg-paper p-6 shadow-brutal">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-12 items-center justify-center border-2 border-ink bg-brand text-xl font-bold">
                  {index + 1}
                </span>
                <Icon aria-hidden="true" className="size-7" />
              </div>
              <h3 className="text-2xl font-bold uppercase tracking-tight">{title}</h3>
              <p className="text-base text-muted-fg">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="page-container pt-12 md:pt-16">
        <div
          data-surface="ink"
          className="flex flex-col items-start gap-5 border-2 border-ink bg-ink p-8 text-paper md:flex-row md:items-center md:justify-between md:p-12"
        >
          <p className="max-w-xl text-3xl leading-tight font-bold uppercase tracking-tight md:text-4xl">
            Ton dressing déborde ? <span className="text-brand">Fais de la place.</span>
          </p>
          <Button asChild size="lg">
            <Link href="/vendre">
              Mettre un article en vente <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}

/**
 * `connection()` : ces sections se rendent à la requête, pas au build. Le build ne dépend donc pas de l'API ;
 * `getCategoryCatalog` / `getLatestItems` restent mis en cache à l'exécution.
 * `loadOrNull` : l'erreur d'une fonction `'use cache'` perd son type en production (voir `lib/load-or-null.ts`).
 */
async function CategoryBlocks() {
  await connection();
  const catalog = await loadOrNull(getCategoryCatalog);
  if (!catalog) return <InlineError message="Les catégories sont momentanément indisponibles." />;

  const { tree } = catalog;
  if (tree.length === 0) return null;

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tree.map((category) => (
        <li key={category.id} className="border-2 border-ink bg-paper shadow-brutal">
          <Link
            href={`/catalogue?categorie=${category.slug}`}
            className="flex min-h-14 items-center justify-between gap-3 border-b-2 border-ink bg-brand px-4 py-3 text-xl font-bold uppercase tracking-tight hover:bg-brand-soft"
          >
            {category.name}
            <ArrowRight aria-hidden="true" className="size-5" />
          </Link>
          <ul className="flex flex-wrap gap-2 p-4">
            {category.children.map((child) => (
              <li key={child.id}>
                <Link
                  href={`/catalogue?categorie=${child.slug}`}
                  className="inline-flex min-h-11 items-center border-2 border-ink px-3 text-sm font-bold uppercase tracking-wide hover:bg-brand"
                >
                  {child.name}
                </Link>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

async function LatestItems() {
  await connection();
  const latest = await loadOrNull(() => getLatestItems(HOME_ITEMS_COUNT));
  if (!latest) {
    return <InlineError message="Les dernières annonces sont momentanément indisponibles. Réessaie dans un instant." />;
  }

  const { items } = latest;
  if (items.length === 0) {
    return (
      <EmptyState
        title="Aucune annonce pour le moment"
        description="Sois le premier à publier un article."
        action={
          <Button asChild>
            <Link href="/vendre">Vendre un article</Link>
          </Button>
        }
      />
    );
  }
  return <ItemGrid items={items} />;
}

function CategoriesSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 2 }, (_, index) => (
        <Skeleton key={index} className="h-40" />
      ))}
    </div>
  );
}

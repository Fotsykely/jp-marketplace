# JP Marketplace — front

Front Next.js d'une marketplace de vêtements de seconde main entre particuliers.
Il consomme [`jp-marketplace-api`](../jp-marketplace-api) (ASP.NET Core) et couvre toutes ses fonctions :
catalogue, fiche article, favoris, offres, paiement Stripe, profil vendeur, mise en vente avec photos.

Style néo-brutaliste en jaune, noir et blanc. Interface et URLs en français.

## Démarrer

Prérequis : Node 20.9+ et l'API qui tourne sur `http://localhost:5088`
(`docker compose up -d` puis `dotnet run --project src/JP.Api --launch-profile http` côté API).

```bash
cp .env.example .env.local   # optionnel : ce sont aussi les valeurs par défaut en local
npm install
npm run dev                  # http://localhost:3000
```

L'API n'autorise le CORS que pour `http://localhost:3000` : garder ce port. Comptes du seed : `alice` et `bob`,
mot de passe `Password123!`.

| Variable | Rôle |
|---|---|
| `API_BASE_URL` | Origine de l'API, sans `/api` ni slash final. Lue côté serveur uniquement. |
| `SITE_URL` | URL publique (métadonnées, `sitemap.xml`, `robots.txt`). |
| `NEXT_PUBLIC_APP_CURRENCY` | Devise d'affichage (`EUR`). L'API n'expose pas de devise par annonce. |

## Scripts

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement (Turbopack). |
| `npm run build` / `npm start` | Build et serveur de production. Le build réussit même si l'API est arrêtée. |
| `npm run lint` | ESLint. |
| `npm run typecheck` | `tsc --noEmit`. |
| `npm test` | Tests unitaires (Vitest). |

## Architecture

Clean Architecture, dépendances toujours dirigées vers l'intérieur :

```
domain/           types purs, règles métier, erreurs typées, ports (interfaces)
application/      un use case par intention (constructeur + execute())
infrastructure/   adaptateurs HTTP vers l'API, session, config, container/ (composition root)
app/ components/  présentation : pages, server actions, composants
```

- `domain/` et `application/` n'importent ni Next, ni React, ni `fetch` : ils se testent avec de faux dépôts.
- `components/` n'importe jamais `infrastructure/`. Le code partagé n'importe jamais depuis `app/`.
- Les réponses de l'API sont validées avec zod à la frontière (`infrastructure/http/schemas.ts`) puis converties en types du domaine.
- Les server actions restent minces : validation zod, `requireSession`, use case, `revalidatePath`/`updateTag`, retour minimal.

### Authentification (BFF)

Le JWT de l'API vit dans un cookie `httpOnly` (`jp_session`) et n'atteint jamais le navigateur : tous les appels
partent du serveur. Le jeton dure 60 min et n'est pas renouvelable ; à l'échéance (ou sur un 401), l'utilisateur est renvoyé vers
`/connexion?expired=1&next=…`. `proxy.ts` ne fait qu'une redirection optimiste ; l'autorisation réelle est revérifiée
dans chaque page et chaque action. Le paramètre `next` passe par `lib/safe-redirect.ts` (anti open-redirect).

### Cache Components

`cacheComponents` est activé : tout accès à `cookies()`, `params`, `searchParams` ou à une donnée non mise en cache
doit se trouver sous `<Suspense>` ou un `loading.tsx`. Les données publiques (catégories, dernières annonces, métadonnées d'une fiche)
passent par des fonctions `'use cache'` de `infrastructure/container/catalog.ts`. Une erreur levée dans une de ces fonctions traverse la frontière du cache comme une `Error` générique (classe et message effacés en production) :
on ne peut pas y faire `instanceof`, d'où `lib/load-or-null.ts` pour les données facultatives (accueil, sitemap). Les formulaires ne s'appuient pas sur un `useEffect`
pour afficher leurs toasts de succès : la revalidation démonte souvent le formulaire (voir `components/ui/with-success-toast.ts`).

## Design system

Source de vérité : [`design-system/jp-marketplace/MASTER.md`](design-system/jp-marketplace/MASTER.md) (palette, contrastes calculés,
typographie, composants, statuts, anti-patterns). Tokens dans `app/globals.css`.

- Jaune `#FFD400`, noir `#0A0A0A`, blanc `#FFFFFF`. **Jamais de jaune en texte sur fond blanc** (contraste 1,43:1).
- Bordures de 2 px, ombres dures, rayon 0 (pastilles pour les badges), police Space Grotesk.
- Effet d'appui de 120 ms, désactivé sous `prefers-reduced-motion`. Focus visible de 3 px. Cibles tactiles de 44 px minimum.
- Un statut n'est jamais porté par la couleur seule : il y a toujours un libellé.

## Limites de l'API contournées côté front

L'API n'a pas été modifiée. Ce qui lui manque est géré ici :

- **Mes annonces** (`/compte/annonces`) : `GET /items?sellerId=` ne renvoie que les annonces disponibles. Les annonces réservées
  ou vendues n'apparaissent pas ; un encart l'explique.
- **Offres reçues** : il n'existe pas de boîte d'offres globale. Elles s'affichent annonce par annonce, sur la fiche de l'annonce vue par son vendeur.
- **Favori ou offre déjà faite** : pas de test d'existence côté API. `IsItemFavoritedUseCase` et `FindMyOfferForItemUseCase`
  parcourent les listes paginées (plafond de 10 pages de 100).
- **Retour de paiement** : Stripe redirige vers `/checkout/success` sans identifiant de session. La page ne peut donc pas vérifier le
  paiement ; elle renvoie vers « Mes offres », où le statut de l'article fait foi.

## Limites connues

- Une annonce supprimée répond **HTTP 200** avec la page « introuvable » et une balise `noindex` : avec Cache Components,
  la coquille est envoyée avant que la donnée ne soit lue, et le statut ne peut plus changer. C'est le comportement documenté de Next.js.
- Une annonce ayant fait l'objet d'un paiement ne peut plus être supprimée (règle de l'API ; le message est affiché dans la boîte de dialogue).
- Pas de limitation de débit sur la connexion côté front : à placer devant l'API ou le front en production.
- `images.dangerouslyAllowLocalIP` n'est actif qu'en développement (les photos viennent de `localhost:5088`).

## Tests

`npm test` couvre le domaine (arbre des catégories, règles d'offre et de statut, pagination), les adaptateurs HTTP (ProblemDetails
vers erreurs du domaine, codes Identity rattachés aux champs, schémas zod dont les URLs de photos vides), les use cases avec de faux dépôts
et les utilitaires (`safe-redirect`, `format`, pagination visible, paramètres du catalogue).

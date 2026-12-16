# JP Marketplace — front

Front Next.js d'une marketplace de vêtements de seconde main entre particuliers.
Il consomme [`jp-marketplace-api`](../jp-marketplace-api) (ASP.NET Core) et couvre toutes ses fonctions :
catalogue, fiche article, favoris, réservation et négociation (paiement à la remise), boutiques et vitrines publiques, mise en vente avec photos,
et les comptes : mot de passe oublié, confirmation de l'adresse e-mail, connexion avec Google.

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
mot de passe `Password123!`. Les e-mails du développement (confirmation, mot de passe oublié, notifications) n'en sortent pas :
ils arrivent dans **Mailpit**, sur <http://localhost:8025> (lancé par le `docker compose up -d` de l'API).

| Variable | Rôle |
|---|---|
| `API_BASE_URL` | Origine de l'API, sans `/api` ni slash final. Lue côté serveur uniquement. |
| `SITE_URL` | URL publique (métadonnées, `sitemap.xml`, `robots.txt`). |
| `NEXT_PUBLIC_APP_CURRENCY` | Devise d'affichage (`MGA`, l'ariary). L'API n'expose pas de devise par annonce. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | « Continuer avec Google ». **Les deux ou aucune** : sans elles, le bouton est absent et le reste fonctionne. Lues au démarrage du serveur (pas au build). Le secret ne quitte jamais ce serveur. |

### Activer « Continuer avec Google »

1. Dans la [Google Cloud Console](https://console.cloud.google.com/apis/credentials) : écran de consentement OAuth, puis **Identifiants → Créer des identifiants → ID client OAuth**, type **Application Web**.
2. **URI de redirection autorisé** : `http://localhost:3000/connexion/google/callback`, à l'identique (en production : `{SITE_URL}/connexion/google/callback`).
3. Mettre l'identifiant et le secret dans `.env.local` (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) et redémarrer `npm run dev`.
4. Côté API, le même identifiant : `dotnet user-secrets set "Google:ClientId" "<id>.apps.googleusercontent.com"` (voir le README de l'API). Sans lui, l'API répond 404 à la connexion Google.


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
partent du serveur. Le jeton dure 7 jours et n'est pas renouvelable, mais il est **révocable** : l'API y met une empreinte du « security stamp »
du compte et la compare à la base à chaque requête, donc un changement de mot de passe ou « Se déconnecter de tous les appareils »
(`/compte/securite`) coupe toutes les sessions. À l'échéance (ou sur un 401), l'utilisateur est renvoyé vers
`/connexion?expired=1&next=…`. `proxy.ts` ne fait qu'une redirection optimiste ; l'autorisation réelle est revérifiée
dans chaque page et chaque action. Le paramètre `next` passe par `lib/safe-redirect.ts` (anti open-redirect).

### Comptes : mot de passe oublié, confirmation, Google

- **Mot de passe oublié** : `/mot-de-passe-oublie` répond toujours par le même message neutre (on ne révèle pas si l'adresse a un compte).
  Le lien de l'e-mail mène à `/mot-de-passe/nouveau?uid=…&token=…` ; un lien abîmé est reconnu avant d'afficher le formulaire. Un mot de passe réinitialisé coupe toutes les sessions.
  Les règles du mot de passe sont partagées avec l'inscription (`passwordRules`) : un test vérifie qu'elles ne divergent pas.
- **Confirmation de l'adresse** : tant qu'elle n'est pas confirmée, on peut parcourir et se connecter, mais pas publier, faire une offre ni réserver
  (l'API répond 409 `email_not_confirmed`). Un bandeau sous l'en-tête et la page `/compte/securite` (état, « Renvoyer l'e-mail ») le rappellent ; l'action
  refusée renvoie vers `/compte/securite?next=…`, puis revient. `/confirmer-email` demande un **clic** : confirmer n'est pas un effet de bord de l'affichage de la page
  (un robot qui prévisualise un lien ne doit pas confirmer à la place de la personne).
- **Connexion avec Google** : le serveur Next mène le flux « code d'autorisation + PKCE (S256) » ; l'API ne reçoit que le jeton d'identité et le vérifie elle-même.
  - `GET /connexion/google` (route handler) pose un cookie `httpOnly` de 10 minutes, limité au chemin `/connexion/google`, avec le `state`, la clé PKCE et la page de destination, puis redirige vers Google.
  - `GET /connexion/google/callback` lit et **efface** ce cookie (un `state` ne sert qu'une fois), compare le `state` en temps constant, échange le code (le secret du client reste ici), et appelle l'API.
    Session → cookie `jp_session` et retour à la page voulue. Personne inconnue → le jeton d'identité attend dans un autre cookie `httpOnly`, limité à `/inscription/google`, pendant que la personne choisit son pseudo.
    Annulation chez Google → message calme ; tout le reste → `/connexion?error=google`.
  - `/inscription/google` (« Choisis ton pseudo », pseudo proposé par l'API) redonne le jeton à l'API avec le pseudo ; un jeton refusé termine proprement le parcours.
  - Les deux route handlers appellent `await connection()` en premier : sans cela, Next les prérend au build et fige la redirection, sans cookie.

### Cache Components

`cacheComponents` est activé : tout accès à `cookies()`, `params`, `searchParams` ou à une donnée non mise en cache
doit se trouver sous `<Suspense>` ou un `loading.tsx`. Les données publiques (catégories, dernières annonces, métadonnées d'une fiche)
passent par des fonctions `'use cache'` de `infrastructure/container/catalog.ts`. Une erreur levée dans une de ces fonctions traverse la frontière du cache comme une `Error` générique (classe et message effacés en production) :
on ne peut pas y faire `instanceof`, d'où `lib/load-or-null.ts` pour les données facultatives (accueil, sitemap). Les formulaires ne s'appuient pas sur un `useEffect`
pour afficher leurs toasts de succès : la revalidation démonte souvent le formulaire (voir `components/ui/with-success-toast.ts`).

## Réservation et négociation (paiement à la remise)

Il n'y a **pas de paiement en ligne** : l'acheteur paie le vendeur en main propre, à la remise. Le code Stripe de l'API est
en veille (`Payments:Enabled=false`) et le front ne l'appelle plus.

- **Réserver** : sur une annonce disponible, « Réserver à X » (avec confirmation) bloque l'article **48 h** au prix affiché, sans attendre le vendeur. Limite de **3 réservations en cours** par acheteur.
- **Négocier** : l'acheteur propose un prix (inférieur au prix demandé). L'autre partie accepte, refuse ou répond par **un autre prix** ; les prix doivent se rapprocher (le vendeur monte, l'acheteur descend). Un prix accepté réserve l'article.
- **Téléphone** : obligatoire pour réserver, faire une offre, y répondre ou contre-proposer (`/compte/coordonnees`, avec un bouton pour reprendre le numéro d'une boutique). L'API répond 409 `phone_required` ; l'action renvoie alors vers ce formulaire et ramène sur l'article. Une fois l'article réservé, chaque partie voit le numéro de l'autre (liens d'appel et WhatsApp). Le numéro n'apparaît jamais ailleurs.
- **Clôturer** : le vendeur clique « Vente conclue » après la remise (l'article passe en « Vendu », sans retour possible), ou « Vendu ailleurs » sur un article encore disponible. Le vendeur **ou** l'acheteur peut annuler une réservation : l'article redevient disponible.
- **Expiration** : sans remise, la réservation prend fin d'elle-même après 48 h (c'est l'API qui la fait respecter ; le front affiche le temps restant).

| Page | Rôle |
| --- | --- |
| `/compte/ventes` | Tableau de bord vendeur, trois onglets (`?onglet=`) : **Offres en cours** (celles qui attendent ma réponse d'abord), **Réservations en cours** (contact, temps restant, « Vente conclue », annulation) et **Vendus** (y compris vendus ailleurs). |
| `/compte/offres` | « Mes achats » : **Mes offres** (les contre-offres à traiter d'abord), **Mes réservations** (contact, temps restant, annulation) et **Achetés**. |
| `/compte/coordonnees` | Mon numéro de téléphone et la case WhatsApp. |

Les durées et limites (48 h, 3 réservations) sont décidées par l'API ; le front en garde une copie dans `domain/reservations/reservation-rules.ts` pour les afficher.

## Boutiques

Un compte peut ouvrir jusqu'à **2 boutiques** (limite imposée par l'API, qui répond 409 au-delà). **Chaque article appartient à une
boutique** : c'est elle, et non le compte, que voient les acheteurs.

| Page | Rôle |
| --- | --- |
| `/b/[slug]` | Vitrine publique : bannière, logo, ville, articles disponibles (recherche et pagination), partage, métadonnées. Son propriétaire y voit un bouton « Modifier » (réglages) et un bouton « Ajouter un article » dans la section Articles. Une boutique inconnue ou en pause répond « introuvable » (`noindex`). |
| `/compte/boutiques` | Mes boutiques et leur limite. |
| `/compte/boutiques/nouvelle` | Création : le nom propose l'adresse (`slugify`), vérifiée en direct auprès de l'API. |
| `/compte/boutiques/[id]` | Gestion en trois onglets, pilotés par `?onglet=` (de vrais liens, seul l'onglet actif charge ses données) : **Infos**, **Articles** (tous les statuts) et **Réglages** (pause et reprise, logo de 2 Mo, bannière de 5 Mo, suppression). |
| `/bienvenue` | Après l'inscription : « Vendre sous mon nom » crée la boutique d'un clic (`CreateDefaultShopUseCase`), sinon choisir un autre nom ou plus tard. |
| `/vendre?boutique=<id>` | Choix de la boutique de l'annonce (présélectionnée si on vient d'une boutique ou si elle est la seule). Sans boutique, on est envoyé la créer puis ramené ici. « Annuler » ramène à la page précédente (sinon à `/compte/boutiques`) et demande confirmation si quelque chose a été saisi ; même bouton à la modification, vers l'annonce. |
| `/vendeurs/[id]` | Une seule boutique : redirection vers sa vitrine ; plusieurs : la liste. |

Règles à connaître :

- Pause : la boutique disparaît du catalogue, du sitemap et de sa vitrine, et n'accepte plus de nouvelle annonce ni de nouvelle offre. La fiche d'un article reste atteignable par son lien direct (l'API ne la filtre pas).
- Suppression : refusée (409) tant qu'un article est réservé, vendu ou payé ; l'API conseille alors la pause.
- Modifier une annonce permet de la déplacer vers une autre boutique **active** du même vendeur, tant qu'elle est disponible.
- Cache : le tag `shops` couvre les métadonnées des vitrines et le sitemap, le tag `items` le nom et le logo affichés sur les cartes. Toute action sur une boutique passe par `refreshShopViews` (`app/_actions/shops.ts`) ; les annonces rafraîchissent aussi les pages de gestion.

## Design system

Source de vérité : [`design-system/jp-marketplace/MASTER.md`](design-system/jp-marketplace/MASTER.md) (palette, contrastes calculés,
typographie, composants, statuts, anti-patterns). Tokens dans `app/globals.css`.

- Jaune `#FFD400`, noir `#0A0A0A`, blanc `#FFFFFF`. **Jamais de jaune en texte sur fond blanc** (contraste 1,43:1).
- Bordures de 2 px, ombres dures, rayon 0 (pastilles pour les badges), police Space Grotesk.
- Effet d'appui de 120 ms, désactivé sous `prefers-reduced-motion`. Focus visible de 3 px. Cibles tactiles de 44 px minimum.
- Un statut n'est jamais porté par la couleur seule : il y a toujours un libellé.

## Limites de l'API contournées côté front

Les boutiques, puis les comptes (sessions révocables, e-mails, mot de passe oublié, confirmation, Google) ont été ajoutés à l'API en même temps que ce front ; hors de cela, elle n'a pas été modifiée. Ce qui lui manque est géré ici :

- **Mes annonces** (`/compte/annonces`) : `GET /items?sellerId=` ne renvoie que les annonces disponibles. Les annonces réservées
  ou vendues sont dans « Mes ventes » ; l'onglet « Articles » d'une boutique (`GET /shops/{id}/items`, réservé au propriétaire) les liste tous.
- **Adresse d'une boutique à la modification** : l'API ne vérifie l'unicité que si l'adresse change, donc la vérification en direct
  ignore l'adresse actuelle. À la création seulement, une ville vide reprend celle du compte ; à la modification, vide veut dire « aucune ».
- **Favori ou offre déjà faite** : pas de test d'existence côté API. `IsItemFavoritedUseCase` et `FindMyOfferForItemUseCase`
  parcourent les listes paginées (plafond de 10 pages de 100).

## Limites connues

- Une annonce supprimée répond **HTTP 200** avec la page « introuvable » et une balise `noindex` : avec Cache Components,
  la coquille est envoyée avant que la donnée ne soit lue, et le statut ne peut plus changer. C'est le comportement documenté de Next.js.
- Les messages d'erreur 409 des boutiques viennent de l'API, qui vouvoie et parle de « slug » (« Ce slug est déjà pris. », « Mettez-la plutôt en pause. ») : ils sont affichés tels quels, contrairement au reste de l'interface qui tutoie.
- Les métadonnées d'une vitrine (titre, image de partage) peuvent avoir quelques minutes de retard : elles sont mises en cache, mais toute action du propriétaire les rafraîchit.
- Les numéros de page sont plafonnés à 10 000 (`MAX_PAGE`) : au-delà, la requête partait vers l'API avec un entier hors limites.
- Une annonce réservée ne peut pas être supprimée (règle de l'API ; le message est affiché dans la boîte de dialogue).
- Pas de limitation de débit sur la connexion côté front : à placer devant l'API ou le front en production. (L'API limite seulement les e-mails : un de chaque sorte toutes les 2 minutes par compte.)
- La connexion Google de bout en bout (vraie page Google) ne s'automatise pas : les tests couvrent le flux jusqu'à la redirection vers Google, le `state`, la clé PKCE, les cookies et l'écran du pseudo ; l'échange du code est testé avec un faux `fetch`, et la vérification du jeton côté API avec un faux Google. Seul un essai à la main avec de vraies clés ferme la boucle.
- L'URI de redirection doit être **identique** à celle de la Google Cloud Console (schéma, hôte, port, chemin) : sinon Google refuse avec `redirect_uri_mismatch`. Elle est construite avec `SITE_URL`.
- Une personne qui crée son compte avec Google n'a pas de mot de passe ; « Mot de passe oublié ? » lui permet d'en choisir un.
- Pas encore de lien de désabonnement ni de préférences pour les notifications par e-mail.
- `images.dangerouslyAllowLocalIP` n'est actif qu'en développement (les photos viennent de `localhost:5088`).

## Tests

`npm test` couvre le domaine (arbre des catégories, règles d'offre et de statut, règles des boutiques : adresse, limite, images, choix de boutique, pagination), les adaptateurs HTTP (ProblemDetails
vers erreurs du domaine, codes Identity rattachés aux champs, schémas zod dont les URLs de photos vides), les use cases avec de faux dépôts
les schémas de validation des formulaires (annonce, boutique, inscription, mot de passe, pseudo Google) et les utilitaires (`safe-redirect`, `format`, pagination visible, paramètres du catalogue et de la vitrine).
Pour la connexion Google : empreinte PKCE contre le vecteur de la RFC 7636, `state` aléatoire, adresse d'autorisation (aucun secret dedans), échange du code avec un faux `fetch` (refus de Google, réponse malformée, Google injoignable : jamais le corps de la réponse dans l'erreur),
relecture des cookies du flux (trafiqués, tronqués, mélangés), configuration (une seule des deux variables : désactivée, avec un avertissement) et erreur `username_required` de l'API.

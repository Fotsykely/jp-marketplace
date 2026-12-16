# Design System Master — JP Marketplace

> **Règle :** pour une page précise, vérifier d'abord `design-system/jp-marketplace/pages/<page>.md`.
> S'il existe, il **surcharge** ce fichier. Sinon, suivre ce fichier à la lettre.

**Projet :** JP Marketplace (marketplace de seconde main entre particuliers)
**Base :** `ui-ux-pro-max --design-system` (2026-12-03), style **Brutalism**, typo **Space Grotesk**
**Dials :** Variance 8/10 (audacieux, asymétrique) · Motion 4/10 (standard) · Density 5/10 (standard)

---

## Surcharges décidées par l'utilisateur (prioritaires sur l'outil)

L'outil proposait une palette violet `#7C3AED` / vert `#16A34A`. L'utilisateur veut **jaune, noir et blanc** : les couleurs de la marque l'emportent. Le style, la typo et les règles UX de l'outil restent la base.

| Sujet | Proposé par l'outil | Retenu | Pourquoi |
|---|---|---|---|
| Couleurs | violet + vert | **jaune / noir / blanc** | demande explicite de l'utilisateur |
| Poids de police | 700 seul, corps 18–20 px | 700 pour titres, boutons, prix, labels ; **400/500 à 16 px** pour le corps | descriptions d'annonces longues, lisibilité |
| Transitions | « instantanées » (0 s) | **120 ms** sur transform/ombre, coupées avec `prefers-reduced-motion` | la règle UX « état instantané » est un anti-pattern ; l'effet d'appui reste net |
| Animation | GSAP stagger | **aucune lib d'animation** (CSS seulement) | inutile ici, moins de JS |
| Ombres | douces (`0 4px 6px`) | **ombres dures** décalées, sans flou | signature néo-brutaliste |
| Rayons | 8–16 px | **0**, sauf badges en pilule | style Brutalism |
| Rouge d'erreur | `#DC2626` | **`#B91C1C`** | `#DC2626` ne fait que 4,38:1 sur `muted` (échec AA) |

---

## Couleurs

| Token | Hex | Rôle |
|---|---|---|
| `brand` | `#FFD400` | jaune : CTA, blocs hero, badges, surbrillance |
| `brand-soft` | `#FFF3B0` | jaune pâle : fonds de sélection, encarts d'info |
| `ink` | `#0A0A0A` | noir : texte, bordures 2 px, ombres, header |
| `paper` | `#FFFFFF` | blanc : fond de page, cartes |
| `muted` | `#F4F4F0` | gris chaud : fonds secondaires, squelettes |
| `muted-fg` | `#525252` | texte secondaire |
| `danger` | `#B91C1C` | erreurs et actions destructrices (seule couleur hors palette) |

### Contrastes mesurés (WCAG, script de calcul)

| Texte | Fond | Ratio | Verdict |
|---|---|---|---|
| `ink` | `brand` | 13,83:1 | ✅ AA/AAA |
| `ink` | `paper` | 19,80:1 | ✅ |
| `ink` | `muted` | 17,96:1 | ✅ |
| `ink` | `brand-soft` | 17,63:1 | ✅ |
| `muted-fg` | `paper` | 7,81:1 | ✅ |
| `muted-fg` | `muted` | 7,09:1 | ✅ |
| `muted-fg` | `brand-soft` | 6,96:1 | ✅ |
| `danger` | `paper` | 6,47:1 | ✅ |
| `danger` | `muted` | 5,87:1 | ✅ |
| `brand` | `ink` | 13,83:1 | ✅ (jaune sur noir : header, badge « réservé ») |
| `paper` | `ink` | 19,80:1 | ✅ |
| **`brand` | `paper`** | **1,43:1** | ❌ **jamais de jaune en texte ou en icône sur fond blanc** |

Règle : le jaune est un **fond** (avec de l'encre dessus) ou un texte sur **noir**. Jamais l'inverse. L'état ne repose jamais sur la couleur seule : toujours un libellé.

## Logo

Étiquette de prix jaune (bordure `ink` 3 px, ombre dure, trou et ficelle) portant « JP » en Space Grotesk 700, suivie de « MARKETPLACE ». Choisi parmi six pistes (étiquette, cintre, monogramme, boucle, tampon, baobab).

- **Composant :** `LogoMark` et `Logo` dans `app/_components/logo.tsx` (SVG en ligne, tracés sans dépendance à la police). L'ombre suit `currentColor` : `text-ink` sur fond clair, `text-paper` sur fond noir (`inverted`).
- **Fichiers :** `public/brand/` (`logo*.svg` avec le mot, `logo-mark*.svg` sans ; `-dark` pour fond noir, `-mono` une couleur pour impression ou tampon), `app/icon.svg`, `app/apple-icon.png`, `app/favicon.ico`. Le texte y est converti en tracés.
- **Taille minimale :** symbole 24 px ; en dessous (favicon 16 px) le « JP » reste lisible mais sans détail.
- Ne jamais recolorer l'étiquette : jaune `brand` et encre `ink` uniquement.

## Typographie

- **Police :** Space Grotesk, chargée avec `next/font/google` (poids 400, 500, 600, 700).
- **Titres, boutons, prix, labels :** 700, majuscules pour titres/boutons/labels, `tracking-tight` sur les grands titres.
- **Corps :** 400/500, 16 px minimum, `line-height` 1.5, casse normale.
- **Échelle :** hero `clamp(2.5rem, 7vw, 5rem)` · h1 `2.25–3rem` · h2 `1.5–2rem` · h3 `1.125–1.25rem` · corps `1rem` · petit `0.875rem` (jamais en dessous de 12 px).

## Espacement (density 5)

`4 · 8 · 16 · 24 · 32 · 48 · 64 px` (échelle Tailwind 1, 2, 4, 6, 8, 12, 16). Sections : 48–64 px de marge verticale. Conteneur : `max-w-7xl`, gouttières 16 px mobile, 24 px desktop.

## Bordures, ombres, rayons

- **Bordure standard :** `2px solid ink`. Séparateurs fins : `1px solid ink`.
- **Ombres dures** (sans flou) : `sm 2px 2px 0 ink` · `md 4px 4px 0 ink` (cartes, boutons, champs) · `lg 6px 6px 0 ink` (survol, dialogues).
- **Rayon :** `0`. Les badges et pastilles de statut sont en `rounded-full`.

## Mouvement

- **Effet d'appui** (boutons, cartes cliquables) : repos ombre `md` → survol `translate(-2px,-2px)` + ombre `lg` → clic `translate(2px,2px)` + ombre `0`. Durée **120 ms**, `ease-out`, sur `transform` et `box-shadow` uniquement.
- `prefers-reduced-motion: reduce` : pas de translation, l'ombre change seule ; pas de pulsation des squelettes.
- Pas de `back.out` ni de rebond sur les listes denses.

## Focus & interaction

- `:focus-visible` : `outline 3px solid ink`, `outline-offset 2px` ; sur surface noire : `outline` jaune.
- Cibles tactiles ≥ **44 × 44 px**, 8 px minimum entre deux cibles.
- `cursor: pointer` sur tout élément cliquable. Jamais de `outline: none` sans remplaçant.
- Icônes : `lucide-react` uniquement, jamais d'emoji. Icône seule = `aria-label`.

## Composants

| Composant | Spec |
|---|---|
| **Button** | `primary` jaune/encre · `dark` noir/blanc · `outline` blanc/encre · `ghost` sans fond · `danger` rouge/blanc. Bordure 2 px, ombre `md`, effet d'appui, hauteur 44 px (`sm` 36 px seulement hors tactile), 700 majuscules. `disabled` : gris `muted`, sans ombre. |
| **Input / Textarea / Select** | fond blanc, bordure 2 px, ombre `sm`, hauteur 44 px, texte 16 px (évite le zoom iOS). Focus : outline 3 px + ombre `md`. Erreur : bordure `danger` + message sous le champ (`aria-describedby`, `aria-invalid`). Label **toujours visible** au-dessus. |
| **Card** (annonce) | blanc, bordure 2 px, ombre `md`, effet d'appui. Image ratio **4:5**, prix en 700, marque/taille en `muted-fg`. |
| **Badge** | pilule, bordure 1–2 px, 12–13 px 700 majuscules. |
| **Dialog / Sheet / Dropdown** | fond blanc, bordure 2 px, ombre `lg`, overlay `ink/60`. Fermeture à l'Échap, focus piégé (Radix). |
| **Toast** (sonner) | noir/blanc, bordure 2 px, ombre `md` ; erreur : fond blanc, bordure et texte `danger`. |
| **Skeleton** | `muted` avec bordure 2 px `ink/10`, pulsation coupée en `reduced-motion`. |
| **Header** | fond `ink`, texte blanc, bouton « Vendre » jaune ; sticky, 64 px. |

### Statuts d'annonce et d'offre

| Statut | Rendu |
|---|---|
| Article `Available` | badge jaune/encre « Disponible » |
| Article `Reserved` | badge noir/jaune « Réservé » |
| Article `Sold` | badge blanc bordé, texte barré « Vendu » |
| Offre `Pending` | badge blanc bordé « En attente » |
| Offre `Accepted` | badge jaune/encre « Acceptée » |
| Offre `Declined` | badge `muted` « Refusée » |
| Offre `Cancelled` | badge `muted`, texte barré « Annulée » |

## Mise en page

- **Grille d'annonces :** 2 colonnes (≥ 375 px), 3 (≥ 768 px), 4 (≥ 1024 px), gap 16 px mobile / 24 px desktop.
- **Asymétrie contrôlée** (variance 8) : héro en bloc jaune décalé, titres alignés à gauche, sections séparées par des filets noirs 2 px, bandeaux défilants interdits.
- **Pas de scroll horizontal** à 375 px. Aucun contenu masqué par le header sticky (`scroll-margin-top`).
- **Images :** dimensions réservées (ratio) pour éviter le CLS ; `priority`/`preload` uniquement sur l'image LCP.

## Anti-patterns

- ❌ Jaune en texte ou icône sur blanc (1,43:1).
- ❌ Emojis comme icônes.
- ❌ `cursor` par défaut sur un élément cliquable.
- ❌ Survols qui décalent la mise en page (on translate, on ne `scale` pas).
- ❌ Placeholder comme seul label ; erreur seulement en haut du formulaire.
- ❌ Focus invisible.
- ❌ Statut porté par la couleur seule.
- ❌ Texte < 12 px, gris sur gris.

## Checklist avant livraison

- [ ] Aucun emoji comme icône ; icônes toutes `lucide-react`
- [ ] `cursor-pointer` sur tous les éléments cliquables
- [ ] Transitions 120 ms sur transform/ombre, coupées en `reduced-motion`
- [ ] Contraste texte ≥ 4,5:1 (tableau ci-dessus), aucun jaune sur blanc
- [ ] Focus visible partout, navigation clavier complète
- [ ] Cibles tactiles ≥ 44 px
- [ ] Labels visibles, erreurs sous les champs
- [ ] Responsive vérifié à 375, 768, 1024, 1440 px
- [ ] Pas de scroll horizontal, pas de contenu sous le header sticky
- [ ] Images avec ratio réservé (CLS < 0,1)

@AGENTS.md

# JP Marketplace — front

Front Next.js (App Router, Cache Components) de `jp-marketplace-api`. Voir `README.md` pour le démarrage et l'architecture.

## Règles du projet

- **Lire `node_modules/next/dist/docs/` avant d'écrire du code Next** : cette version diffère de ce que l'on connaît (`proxy.ts`, `cacheComponents`, `updateTag`, `PageProps`).
- Couches : `domain/` → `application/` → `infrastructure/` (+ `container/`) → `app/` + `components/`. Le domaine et l'application n'importent rien d'externe ; `components/` n'importe jamais `infrastructure/` ; le code partagé n'importe jamais depuis `app/`.
- Tout accès à `cookies()`, `params`, `searchParams` ou à une donnée non cachée se fait sous `<Suspense>` ou `loading.tsx`. Le build doit réussir **même si l'API est arrêtée**.
- **Une erreur levée dans une fonction `'use cache'` perd son type en production** (`Error` générique, seul `digest` survit) : ne jamais faire `instanceof` dessus. Pour une donnée publique facultative, utiliser `loadOrNull` (`lib/load-or-null.ts`).
- Server actions minces : zod → `requireSession` → use case → `toErrorState`/`toActionResult` → revalidation. Ne pas afficher un toast de succès depuis un `useEffect` (utiliser `withSuccessToast`).
- Design : `design-system/jp-marketplace/MASTER.md` fait foi. Jamais de jaune en texte sur blanc. Pas d'emoji comme icône. Statut = libellé, jamais la couleur seule.
- Ne pas modifier l'API sans en parler : ses manques sont contournés côté front (voir « Limites de l'API » dans le README). Les boutiques, puis la réservation à la remise (contre-offres, téléphone, « vente conclue »), sont les exceptions assumées : ajoutées côté API avant leur front. Il n'y a plus de paiement en ligne côté front.
- Interface et messages en français ; code, commits et noms techniques en anglais.

## Vérifier avant de rendre

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

Les erreurs de `tsc` dans `.next/dev/types/` viennent d'un serveur de dev en cours, pas du code.

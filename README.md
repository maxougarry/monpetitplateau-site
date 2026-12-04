# Mon Petit Plateau — Site vitrine (`monpetitplateau.app`)

Site statique Vite + Three.js déployé automatiquement sur GitHub Pages via `.github/workflows/deploy.yml`.

## Développement local

```bash
npm install
npm run dev      # serveur de dev avec rechargement à chaud
npm run build    # génère dist/ (vérifie le bundle complet)
npm run preview  # teste le build dist/ en local
```

## Mettre à jour le site lors d’une nouvelle version de l’app

- **Les 8 cases du plateau 3D et captures** : modifier `src/data/features.js` et remplacer les images dans `public/captures/`.
- **L’Édition Deluxe (tarifs, avantages, couleurs) et les nouveautés de l’app** : modifier `src/data/content.js`.
- **Questions fréquentes** : modifier `src/data/faq.js` (affichées sur la page ET reprises dans les données structurées
  lues par Google et les IA). Ne décrire que ce qui est déjà publié sur les stores.
- **Pages légales (`/confidentialite/`, `/conditions/`, `/mentions-legales/`, `/suppression-de-compte/`)** : régénérer depuis le dépôt de l’app (`tablee`) vers `public/`.
- **Liens universels et invitations** : les fichiers dans `public/.well-known/`, `public/invite/` et `public/CNAME` sont copiés tels quels dans `dist/`.

## Déploiement GitHub Pages

Dans **Settings → Pages → Build and deployment → Source**, choisir **GitHub Actions** : chaque push sur `main` construit `dist/` et publie sur `https://monpetitplateau.app/`.

## Référencement (SEO) et moteurs de réponse IA (GEO)

- **Pré-rendu** : tout le texte de `src/data/` (avantages, formules, nouveautés, FAQ) est écrit dans le HTML au build
  par `src/seo/prerender.js` (plugin de `vite.config.js`), aux emplacements `<!--prerender:…-->` d'`index.html`. Les
  robots qui n'exécutent pas le JavaScript (la plupart des robots d'IA) le lisent donc. `main.js` ne fait que l'interactif.
- **Données structurées** (`<script type="application/ld+json">`) : l'app, l'éditeur, le site et la FAQ, générés
  depuis les mêmes données. Comptes Instagram/TikTok : les ajouter dans `SOCIAL_PROFILES` (`src/seo/prerender.js`).
  Pas de note moyenne tant que les stores n'en affichent pas : Google sanctionne une note inventée.
- **Pages de contenu** (guides, presse) : un fichier par page dans `src/pages/`, listé dans `src/pages/index.js`,
  rendu au build par `src/seo/pages.js` (gabarit, données structurées Article/FAQ/fil d'Ariane) vers
  `dist/<slug>/index.html`. Ne décrire que ce qui est publié sur les stores ; changer `updated` quand le texte change.
  Les voir en local : `npm run build && npm run preview`.
- **`sitemap.xml`** : généré au build (pages légales + pages de contenu, `src/seo/pages.js`). **`public/robots.txt`**, **`public/llms.txt`**
  (résumé de l'app pour les assistants IA : le tenir aligné avec la FAQ).
- **Image de partage** `public/og-image.png` (1200 × 630) : source `scripts/og-image.html`, rendu `npm run og`.
- Vérifier après déploiement : <https://search.google.com/test/rich-results>, <https://www.opengraph.xyz/>.


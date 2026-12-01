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
- **Pages légales (`/confidentialite/`, `/conditions/`, `/mentions-legales/`, `/suppression-de-compte/`)** : régénérer depuis le dépôt de l’app (`tablee`) vers `public/`.
- **Liens universels et invitations** : les fichiers dans `public/.well-known/`, `public/invite/` et `public/CNAME` sont copiés tels quels dans `dist/`.

## Déploiement GitHub Pages

Dans **Settings → Pages → Build and deployment → Source**, choisir **GitHub Actions** : chaque push sur `main` construit `dist/` et publie sur `https://monpetitplateau.app/`.

/**
 * Pages de contenu (guides, presse) et sitemap, générés au build par le plugin de vite.config.js.
 *
 * Chaque page vit dans src/pages/<slug>.js et exporte un objet :
 *   { slug, title, description, h1, chapo, updated: 'AAAA-MM-JJ', type: 'guide' | 'page',
 *     body: '<html>', faq: [{ q, a }] }
 * `body` est du HTML écrit à la main (contenu de confiance) ; `faq` est du texte brut, échappé ici.
 * La page est servie à /<slug>/ et ajoutée au sitemap.
 */
import { APP_STORE_URL, PLAY_URL, SITE_URL, escapeHtml } from './prerender.js';

const STYLES = `
  @font-face { font-family: 'Baloo 2'; font-weight: 600 800; font-display: swap; src: url('/polices/baloo-2.woff2') format('woff2'); }
  @font-face { font-family: 'Nunito Sans'; font-weight: 400 700; font-display: swap; src: url('/polices/nunito-sans.woff2') format('woff2'); }
  :root { --bg:#FBF7F0; --surface:#FFFDF9; --ink:#23245C; --body:#2B2A35; --muted:#5C5968; --line:rgba(35,36,92,.12);
          --violet:#6A4FE0; --violet-deep:#4A379C; --violet-soft:rgba(106,79,224,.10); }
  * { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; }
  body { margin: 0; background: var(--bg); color: var(--body); font: 18px/1.65 'Nunito Sans', 'Segoe UI', Roboto, sans-serif; }
  a { color: var(--violet-deep); }
  .wrap { max-width: 760px; margin: 0 auto; padding: 0 20px; }
  .top { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 18px 0; }
  .brand { display: flex; align-items: center; gap: 10px; color: var(--ink); text-decoration: none;
           font: 800 21px/1 'Baloo 2', sans-serif; }
  .brand img { width: 40px; height: 40px; }
  .top-cta { background: var(--ink); color: #fff; text-decoration: none; font-weight: 700; font-size: 15px;
             padding: 9px 16px; border-radius: 999px; }
  .crumbs { font-size: 14px; color: var(--muted); margin: 8px 0 0; }
  .crumbs a { color: var(--muted); }
  h1 { font: 800 clamp(34px, 6vw, 50px)/1.06 'Baloo 2', sans-serif; color: var(--ink); margin: 18px 0 14px; letter-spacing: -.015em; }
  .chapo { font-size: 21px; line-height: 1.5; color: var(--ink); margin: 0 0 10px; }
  .meta { font-size: 14px; color: var(--muted); margin: 0 0 30px; }
  article h2 { font: 800 29px/1.15 'Baloo 2', sans-serif; color: var(--ink); margin: 42px 0 12px; }
  article h3 { font: 800 21px/1.25 'Baloo 2', sans-serif; color: var(--ink); margin: 26px 0 8px; }
  article p, article li { margin: 0 0 14px; }
  article ul, article ol { padding-left: 24px; margin: 0 0 18px; }
  article li { margin-bottom: 8px; }
  .encart { background: var(--surface); border: 1px solid var(--line); border-left: 6px solid var(--violet);
            border-radius: 18px; padding: 18px 22px; margin: 26px 0; }
  .encart p:last-child { margin-bottom: 0; }
  table { width: 100%; border-collapse: collapse; margin: 8px 0 22px; font-size: 16px; background: var(--surface); }
  th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--line); vertical-align: top; }
  th { color: var(--ink); font-weight: 700; }
  .faq { margin: 46px 0 0; }
  .faq details { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; margin: 0 0 10px; }
  .faq summary { cursor: pointer; list-style: none; padding: 14px 18px; }
  .faq summary::-webkit-details-marker { display: none; }
  .faq summary h3 { display: inline; margin: 0; font-size: 19px; }
  .faq details p { padding: 0 18px 16px; margin: 0; }
  .cta { background: var(--ink); color: #fff; border-radius: 26px; padding: 30px 26px; margin: 52px 0 0; text-align: center; }
  .cta h2 { font: 800 30px/1.1 'Baloo 2', sans-serif; color: #fff; margin: 0 0 8px; }
  .cta p { color: #CBCDEF; margin: 0 0 20px; }
  .stores { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
  .stores a { background: var(--violet); color: #fff; text-decoration: none; font-weight: 700; padding: 12px 20px; border-radius: 14px; }
  .autres { margin: 44px 0 0; }
  .autres ul { list-style: none; padding: 0; display: grid; gap: 8px; }
  footer { margin: 56px 0 0; padding: 22px 0 40px; border-top: 1px solid var(--line); font-size: 14px; color: var(--muted); }
  footer ul { list-style: none; padding: 0; margin: 0 0 10px; display: flex; flex-wrap: wrap; gap: 6px 18px; }
  footer a { color: var(--muted); }
  @media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
  @media (max-width: 420px) { .brand { font-size: 18px; } .brand img { width: 34px; height: 34px; } .top-cta { font-size: 14px; padding: 8px 12px; } table { font-size: 15px; } }
`;

function jsonLd(page) {
  const url = `${SITE_URL}${page.slug}/`;
  const graph = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Mon Petit Plateau', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: page.h1, item: url },
      ],
    },
  ];
  if (page.type === 'guide') {
    graph.push({
      '@type': 'Article',
      headline: page.h1,
      description: page.description,
      url,
      inLanguage: 'fr-FR',
      datePublished: page.published || page.updated,
      dateModified: page.updated,
      image: `${SITE_URL}og-image.png`,
      author: { '@id': `${SITE_URL}#organisation` },
      publisher: { '@id': `${SITE_URL}#organisation` },
      about: { '@id': `${SITE_URL}#app` },
    });
  }
  if (page.faq?.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: page.faq.map(({ q, a }) => ({
        '@type': 'Question',
        name: q.replace(/ /g, ' '),
        acceptedAnswer: { '@type': 'Answer', text: a.replace(/ /g, ' ') },
      })),
    });
  }
  graph.push({
    '@type': 'Organization',
    '@id': `${SITE_URL}#organisation`,
    name: 'Mon Petit Plateau',
    url: SITE_URL,
    logo: `${SITE_URL}icone-512.png`,
  });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2).replace(/</g, '\\u003c');
}

function formatDate(iso) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function renderPage(page, allPages) {
  const url = `${SITE_URL}${page.slug}/`;
  const others = allPages.filter((p) => p.slug !== page.slug && p.type === 'guide');
  const faq = page.faq?.length
    ? `<section class="faq" aria-labelledby="faq-titre">
        <h2 id="faq-titre">Questions fréquentes</h2>
        ${page.faq
          .map(({ q, a }) => `<details><summary><h3>${escapeHtml(q)}</h3></summary><p>${escapeHtml(a)}</p></details>`)
          .join('\n        ')}
      </section>`
    : '';
  const autres = others.length
    ? `<nav class="autres" aria-labelledby="autres-titre">
        <h2 id="autres-titre">À lire aussi</h2>
        <ul>${others.map((p) => `<li><a href="/${p.slug}/">${escapeHtml(p.h1)}</a></li>`).join('')}</ul>
      </nav>`
    : '';
  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${escapeHtml(page.title)}</title>
  <meta name="description" content="${escapeHtml(page.description)}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="${url}">
  <link rel="icon" href="/icone-512.png">
  <link rel="apple-touch-icon" href="/icone-512.png">
  <meta name="apple-itunes-app" content="app-id=6832738752">
  <meta property="og:type" content="${page.type === 'guide' ? 'article' : 'website'}">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:site_name" content="Mon Petit Plateau">
  <meta property="og:title" content="${escapeHtml(page.h1)}">
  <meta property="og:description" content="${escapeHtml(page.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE_URL}og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preload" href="/polices/baloo-2.woff2" as="font" type="font/woff2" crossorigin>
  <style>${STYLES}</style>
  <script type="application/ld+json">
${jsonLd(page)}
  </script>
</head>
<body>
  <div class="wrap">
    <header class="top">
      <a class="brand" href="/"><img src="/marque.svg" alt="" width="40" height="40">Mon Petit Plateau</a>
      <a class="top-cta" href="/#telecharger">Télécharger l’app</a>
    </header>
    <p class="crumbs"><a href="/">Accueil</a> › ${escapeHtml(page.h1)}</p>
    <main>
      <article>
        <h1>${escapeHtml(page.h1)}</h1>
        <p class="chapo">${escapeHtml(page.chapo)}</p>
        <p class="meta">Mis à jour le ${formatDate(page.updated)}</p>
        ${page.body}
        ${faq}
      </article>
      <aside class="cta" aria-label="Télécharger Mon Petit Plateau">
        <h2>Essaie Mon Petit Plateau</h2>
        <p>Gratuit, sans publicité, sur iPhone et Android.</p>
        <div class="stores">
          <a href="${PLAY_URL}">Google Play</a>
          <a href="${APP_STORE_URL}">App Store</a>
        </div>
      </aside>
      ${autres}
    </main>
    <footer>
      <ul>
        <li><a href="/">Accueil</a></li>
        ${allPages.map((p) => `<li><a href="/${p.slug}/">${escapeHtml(p.menu || p.h1)}</a></li>`).join('\n        ')}
        <li><a href="/confidentialite/">Confidentialité</a></li>
        <li><a href="/mentions-legales/">Mentions légales</a></li>
      </ul>
      <p>Les fiches de jeux viennent de BoardGameGeek. Mon Petit Plateau n’est affilié à aucun éditeur de jeux.</p>
    </footer>
  </div>
</body>
</html>
`;
}

/** Pages statiques hors guides (légales, présentes dans public/), avec la date de leur dernière mise à jour. */
const STATIC_URLS = [
  { path: '', updated: '2026-12-04' },
  { path: 'confidentialite/', updated: '2026-12-02' },
  { path: 'conditions/', updated: '2026-12-02' },
  { path: 'mentions-legales/' },
  { path: 'suppression-de-compte/' },
];

export function renderSitemap(pages) {
  const urls = [
    ...STATIC_URLS,
    ...pages.map((p) => ({ path: `${p.slug}/`, updated: p.updated })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- Généré au build par src/seo/pages.js : ne pas éditer dist/sitemap.xml. -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((u) => `  <url><loc>${SITE_URL}${u.path}</loc>${u.updated ? `<lastmod>${u.updated}</lastmod>` : ''}</url>`)
  .join('\n')}
</urlset>
`;
}

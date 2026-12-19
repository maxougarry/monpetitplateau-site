/**
 * Rendu statique, au moment du build, de tout le texte du site qui vient de src/data/.
 *
 * Avant, ces listes étaient remplies par JavaScript dans le navigateur : les robots qui n'exécutent pas
 * le JS (la plupart des robots d'IA, et Google en première passe) voyaient des <ul> vides. Elles sont
 * maintenant écrites directement dans le HTML par le plugin de vite.config.js, et main.js ne fait plus
 * que l'interactif (dé, pion, nuancier).
 *
 * Fonctions pures : chaîne de données → chaîne HTML. Aucun accès au DOM.
 */
import { FREE_PERKS, DELUXE_PERKS, DELUXE_PLANS, APP_UPDATES } from '../data/content.js';
import { FEATURES } from '../data/features.js';
import { FAQ } from '../data/faq.js';
import { PAGES } from '../pages/index.js';

export const SITE_URL = 'https://monpetitplateau.app/';
export const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.monpetitplateau.app';
export const APP_STORE_URL = 'https://apps.apple.com/fr/app/mon-petit-plateau/id6832738752';
export const APP_STORE_ID = '6832738752';

/**
 * Comptes de la marque sur les réseaux (Instagram, TikTok…), à ajouter ici dès qu'ils existent :
 * ils partent dans `sameAs` des données structurées, ce qui aide Google et les IA à relier ces comptes
 * à l'app. Mettre l'URL complète du profil, par ex. 'https://www.instagram.com/monpetitplateau/'.
 */
export const SOCIAL_PROFILES = [];

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderFreePerks() {
  return FREE_PERKS.map((text) => `<li>${escapeHtml(text)}</li>`).join('\n');
}

export function renderDeluxePerks() {
  return DELUXE_PERKS.map(({ title, detail, badge, featured, chips }) => {
    const cls = featured ? ' class="deluxe-perk--featured"' : '';
    const head = badge
      ? `<div class="deluxe-perk-head"><strong>${escapeHtml(title)}</strong><span class="deluxe-perk-badge">${escapeHtml(badge)}</span></div>`
      : `<strong>${escapeHtml(title)}</strong>`;
    const chipsHtml = chips?.length
      ? `<div class="deluxe-perk-chips">${chips.map((c) => `<span>${escapeHtml(c)}</span>`).join('')}</div>`
      : '';
    return `<li${cls}>${head}<span class="deluxe-perk-detail">${escapeHtml(detail)}</span>${chipsHtml}</li>`;
  }).join('\n');
}

export function renderDeluxePlans() {
  return DELUXE_PLANS.map(
    (plan) => `<div class="offer-pill${plan.featured ? ' offer-pill--featured' : ''}">
  ${plan.trialBadge ? `<span class="offer-trial">${escapeHtml(plan.trialBadge)}</span>` : ''}
  <span class="offer-label">${escapeHtml(plan.label)}</span>
  <strong class="offer-price">${escapeHtml(plan.price)}</strong>
  <span class="offer-unit">${escapeHtml(plan.unit)}</span>
  <small class="offer-note">${escapeHtml(plan.note)}</small>
</div>`,
  ).join('\n');
}

export function renderUpdates() {
  return APP_UPDATES.map(
    (item) => `<li class="update-card">
  <div class="update-meta">
    <span class="update-version">v${escapeHtml(item.version)}</span>
    <span class="update-tag">${escapeHtml(item.tag)}</span>
  </div>
  <h3>${escapeHtml(item.title)}</h3>
  <p>${escapeHtml(item.summary)}</p>
</li>`,
  ).join('\n');
}

export function renderFaq() {
  return FAQ.map(
    ({ q, a }) => `<details class="faq-item">
  <summary><h3>${escapeHtml(q)}</h3></summary>
  <p>${escapeHtml(a)}</p>
</details>`,
  ).join('\n');
}

/** Données structurées schema.org : l'app, l'éditeur, le site et la FAQ, en un seul graphe. */
export function buildJsonLd() {
  const organization = {
    '@type': 'Organization',
    '@id': `${SITE_URL}#organisation`,
    name: 'Mon Petit Plateau',
    url: SITE_URL,
    logo: `${SITE_URL}icone-512.png`,
    email: 'contact@monpetitplateau.app',
    ...(SOCIAL_PROFILES.length ? { sameAs: SOCIAL_PROFILES } : {}),
  };
  const app = {
    '@type': 'MobileApplication',
    '@id': `${SITE_URL}#app`,
    name: 'Mon Petit Plateau',
    softwareVersion: '1.2',
    url: SITE_URL,
    description:
      'Application mobile gratuite pour lister sa collection de jeux de société en scannant les codes-barres, la partager avec ses amis, suivre ses prêts, organiser des soirées jeux, choisir à quoi jouer et trancher les points de règles en partie en direct.',
    applicationCategory: 'LifestyleApplication',
    applicationSubCategory: 'Gestion de collection de jeux de société',
    operatingSystem: 'iOS, Android',
    inLanguage: 'fr',
    image: `${SITE_URL}og-image.png`,
    screenshot: FEATURES.filter((f) => f.screenshot).map((f) => `${SITE_URL}${f.screenshot.replace(/^\//, '')}`),
    featureList: [
      ...FEATURES.map((f) => `${f.name.replace(/ /g, ' ')} : ${f.description.replace(/ /g, ' ')}`),
      'Arbitre de règles (Édition Deluxe) : importe un livret de règles (PDF ou photos) et pose tes questions à l’écrit, au micro ou avec une photo du plateau en partie en direct.',
      'Ludothèques partagées (Édition Deluxe) : crée l’espace de ton association, club ou entreprise avec inventaire et prêts entre membres.',
    ],
    installUrl: [PLAY_URL, APP_STORE_URL],
    sameAs: [PLAY_URL, APP_STORE_URL],
    publisher: { '@id': `${SITE_URL}#organisation` },
    offers: [
      { '@type': 'Offer', name: 'Gratuit', price: '0', priceCurrency: 'EUR' },
      ...DELUXE_PLANS.map((plan) => ({
        '@type': 'Offer',
        name: `Édition Deluxe · ${plan.label}`,
        // « 2,99 € » → « 2.99 »
        price: plan.price.replace(/[^\d,]/g, '').replace(',', '.'),
        priceCurrency: 'EUR',
      })),
    ],
  };
  const website = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}#site`,
    name: 'Mon Petit Plateau',
    url: SITE_URL,
    inLanguage: 'fr-FR',
    publisher: { '@id': `${SITE_URL}#organisation` },
  };
  const faq = {
    '@type': 'FAQPage',
    '@id': `${SITE_URL}#faq`,
    mainEntity: FAQ.map(({ q, a }) => ({
      '@type': 'Question',
      name: q.replace(/ /g, ' '),
      acceptedAnswer: { '@type': 'Answer', text: a.replace(/ /g, ' ') },
    })),
  };
  // `<` échappé pour qu'aucun texte ne puisse fermer la balise <script>.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [organization, website, app, faq] }, null, 2)
    .replace(/</g, '\\u003c');
}

/** Contenu de chaque emplacement <!--prerender:NOM--> de index.html. */
export const SLOTS = {
  'free-perks': renderFreePerks,
  'deluxe-perks': renderDeluxePerks,
  'deluxe-plans': renderDeluxePlans,
  updates: renderUpdates,
  faq: renderFaq,
  'json-ld': buildJsonLd,
  guides: renderGuideLinks,
};

/** Liens vers les pages de contenu, pour le pied de page de l'accueil. */
export function renderGuideLinks() {
  return PAGES.map((p) => `<li><a href="/${p.slug}/">${escapeHtml(p.menu || p.h1)}</a></li>`).join('\n');
}

export function prerender(html) {
  return html.replace(/<!--prerender:([a-z-]+)-->/g, (match, name) => {
    const slot = SLOTS[name];
    if (!slot) throw new Error(`Emplacement de pré-rendu inconnu : ${name}`);
    return slot();
  });
}

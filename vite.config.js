import { defineConfig } from 'vite';
import { prerender } from './src/seo/prerender.js';
import { renderPage, renderSitemap } from './src/seo/pages.js';
import { PAGES } from './src/pages/index.js';

/**
 * Écrit dans index.html, au build comme en dev, le texte qui vient de src/data/ (avantages, formules,
 * nouveautés, FAQ, données structurées). Voir src/seo/prerender.js.
 */
function prerenderEditorial() {
  return {
    name: 'mpp-prerender-editorial',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => prerender(html),
    },
  };
}

/**
 * Pages de contenu (src/pages/) et sitemap.xml, écrites dans dist/ au build. En dev, `npm run build &&
 * npm run preview` pour les voir.
 */
function contentPages() {
  return {
    name: 'mpp-content-pages',
    apply: 'build',
    generateBundle() {
      for (const page of PAGES) {
        this.emitFile({ type: 'asset', fileName: `${page.slug}/index.html`, source: renderPage(page, PAGES) });
      }
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: renderSitemap(PAGES) });
    },
  };
}

export default defineConfig({
  base: '/',
  publicDir: 'public',
  plugins: [prerenderEditorial(), contentPages()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
});

import { defineConfig } from 'vite';
import { prerender } from './src/seo/prerender.js';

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

export default defineConfig({
  base: '/',
  publicDir: 'public',
  plugins: [prerenderEditorial()],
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

import { defineConfig, type Plugin } from 'vite';
import { renderHead, renderPage } from './src/page/render';

/** Pre-renders the page from src/config/site.ts so content, navigation and forms work before any script runs. */
function staticPage(): Plugin {
  return {
    name: 'sunseto-static-page',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replace('<!--head-->', renderHead()).replace('<!--app-->', renderPage()),
    },
  };
}

export default defineConfig({
  // relative asset URLs, so the build works from any sub-path (GitHub Pages serves it under /Sunseto/)
  base: './',
  plugins: [staticPage()],
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
});

// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  markdown: {
    // Bez rozšíření GFM: adresy jako www.example.cz se nemají samy měnit na odkazy (web zatím nesmí odkazovat ven).
    gfm: false,
  },
  build: {
    // Styly vždy jako samostatné soubory, aby bezpečnostní politika (CSP) nemusela povolovat vložené styly.
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      // Skripty vždy jako samostatné soubory, aby CSP mohla zakázat vložené skripty (script-src 'self').
      assetsInlineLimit: 0,
    },
  },
});

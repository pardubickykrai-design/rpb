// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  markdown: {
    // Bez rozšíření GFM: adresy jako www.example.cz se nemají samy měnit na odkazy (web zatím nesmí odkazovat ven).
    gfm: false,
  },
});

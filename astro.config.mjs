// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Dominio propio en GitHub Pages: se sirve desde la raíz (base '/').
// TODO: sustituir por el dominio definitivo (también en public/CNAME).
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://example.com',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});

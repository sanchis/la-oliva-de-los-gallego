// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Dominio propio en GitHub Pages: se sirve desde la raíz (base '/').
// El dominio también está en public/CNAME.
export default defineConfig({
  site: 'https://oliva.asanchis.dev',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});

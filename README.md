# La Oliva de los Gallego

Web estática (Astro + Chart.js + Tailwind) con las estadísticas de la recogida de aceituna por temporada.

## Datos

- `src/data/aceituna.csv`: exportación de la hoja "Aceituna Campo". Para actualizar, reemplaza el archivo y haz push.
- `src/data/lluvia.json`: lluvia mensual de San Vicente del Raspeig (Open-Meteo, ERA5, CC BY 4.0).
  Se regenera con `npm run data:rain` (necesita red; el build no). Hazlo tras cada campaña y commitea el JSON.

## Desarrollo

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/
npm run preview
npm test         # tests (Vitest)
```

## Despliegue

Cada push a `main` ejecuta `.github/workflows/deploy.yml`: instala, pasa los tests, compila y publica `dist/`
en GitHub Pages. Si los tests fallan, no se publica.

Configuración (una sola vez):

1. **DNS**: en el proveedor de `asanchis.dev`, crea un registro `CNAME` de `oliva` → `sanchis.github.io`.
2. **GitHub** → Settings → Pages:
   - *Source*: **GitHub Actions**.
   - *Custom domain*: `oliva.asanchis.dev` (también está en `public/CNAME`).
   - Marca **Enforce HTTPS** cuando GitHub haya emitido el certificado. Los `.dev` solo funcionan con HTTPS.
3. Recomendado: verifica el dominio en Settings (de tu cuenta) → Pages → *Verified domains* para que nadie más
   pueda usarlo en otro repo.

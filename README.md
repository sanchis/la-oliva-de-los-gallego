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

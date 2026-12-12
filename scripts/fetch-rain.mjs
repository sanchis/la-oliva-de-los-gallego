#!/usr/bin/env node
/**
 * Descarga la precipitación diaria de San Vicente del Raspeig (Alicante) desde
 * la API histórica de Open-Meteo (reanálisis ERA5, sin API key) y guarda los
 * totales mensuales en src/data/lluvia.json. El build solo lee ese JSON.
 *
 * Uso: npm run data:rain
 * Datos: Open-Meteo.com, licencia CC BY 4.0.
 */
import { writeFile } from 'node:fs/promises';

const LAT = 38.396;
const LON = -0.525;
const DESDE = '1998-01-01';
const SALIDA = new URL('../src/data/lluvia.json', import.meta.url);

// El archivo de Open-Meteo va con unos días de retraso: pedimos hasta hace 7 días.
const hasta = new Date(Date.now() - 7 * 86_400_000).toISOString().slice(0, 10);

const url = new URL('https://archive-api.open-meteo.com/v1/archive');
url.search = new URLSearchParams({
  latitude: String(LAT),
  longitude: String(LON),
  start_date: DESDE,
  end_date: hasta,
  daily: 'precipitation_sum',
  timezone: 'Europe/Madrid',
}).toString();

const res = await fetch(url);
if (!res.ok) throw new Error(`Open-Meteo respondió ${res.status}: ${await res.text()}`);
const { daily } = await res.json();
const { time, precipitation_sum: lluvia } = daily;

/** @type {Record<string, number>} */
const meses = {};
/** @type {Record<string, number>} */
const diasConDato = {};
for (let i = 0; i < time.length; i++) {
  const mes = time[i].slice(0, 7);
  meses[mes] ??= 0;
  diasConDato[mes] ??= 0;
  if (lluvia[i] != null) {
    meses[mes] += lluvia[i];
    diasConDato[mes]++;
  }
}

// Solo meses completos (el último puede estar a medias).
const completos = Object.fromEntries(
  Object.entries(meses)
    .filter(([mes]) => {
      const [y, m] = mes.split('-').map(Number);
      const dias = new Date(Date.UTC(y, m, 0)).getUTCDate();
      return diasConDato[mes] === dias;
    })
    .map(([mes, mm]) => [mes, Math.round(mm * 10) / 10]),
);

const datos = {
  fuente: 'Open-Meteo Historical Weather API (reanálisis ERA5), CC BY 4.0',
  url: 'https://open-meteo.com/',
  ubicacion: { nombre: 'San Vicente del Raspeig (Alicante)', lat: LAT, lon: LON },
  actualizado: new Date().toISOString().slice(0, 10),
  unidad: 'mm',
  meses: completos,
};

await writeFile(SALIDA, JSON.stringify(datos, null, 2) + '\n');
const n = Object.keys(completos).length;
console.log(`Guardados ${n} meses (${Object.keys(completos)[0]} → ${Object.keys(completos).at(-1)}) en src/data/lluvia.json`);

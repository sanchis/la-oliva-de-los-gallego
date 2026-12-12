import csv from '../data/aceituna.csv?raw';
import lluviaJson from '../data/lluvia.json';
import { lluviaTemporada, type LluviaTemporada } from './lluvia';
import { agruparPorTemporada, parseEntregas, pearson, resumenGlobal } from './stats';

/** Datos cargados en tiempo de build. */
export const entregas = parseEntregas(csv);
export const temporadas = agruparPorTemporada(entregas);
export const resumen = resumenGlobal(temporadas);

export const fuenteLluvia = {
  fuente: lluviaJson.fuente,
  url: lluviaJson.url,
  ubicacion: lluviaJson.ubicacion.nombre,
  actualizado: lluviaJson.actualizado,
};

/** Lluvia de cada año del eje (también los años sin recogida). */
export const lluviaPorAño: LluviaTemporada[] = Array.from(
  { length: resumen.ultimaTemporada - resumen.primeraTemporada + 1 },
  (_, i) => lluviaTemporada(lluviaJson.meses, resumen.primeraTemporada + i),
);

const lluviaDe = (t: number) => lluviaPorAño.find((l) => l.temporada === t)!;

/** Correlación entre la lluvia de un periodo y una medida de la temporada. */
const relacion = (periodo: keyof Omit<LluviaTemporada, 'temporada'>, medida: (t: (typeof temporadas)[number]) => number | null) =>
  pearson(
    temporadas.map((t) => lluviaDe(t.temporada)[periodo]),
    temporadas.map(medida),
  );

export const relacionLluviaKilos = relacion('añoAgricola', (t) => t.kilos);
export const relacionOtoñoGrado = relacion('otoño', (t) => t.gradoMedio);

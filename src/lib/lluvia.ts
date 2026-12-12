/**
 * Agregados de lluvia a partir de totales mensuales ("YYYY-MM" → mm).
 *
 * Para relacionar la lluvia con una temporada T (recogida en nov–dic de T) se
 * usa el "año agrícola" previo a la cosecha: de octubre de T-1 a septiembre de T.
 * Además se separan las estaciones que más influyen en el olivo.
 */
export type LluviaMensual = Record<string, number>;

export interface LluviaTemporada {
  temporada: number;
  /** Oct T-1 → Sep T (12 meses antes de la recogida). */
  añoAgricola: number | null;
  /** Mar–May T: floración y cuajado. */
  primavera: number | null;
  /** Jun–Ago T: estrés hídrico de verano. */
  verano: number | null;
  /** Sep–Oct T: engorde y formación de aceite. */
  otoño: number | null;
}

const clave = (año: number, mes: number) => {
  // Normaliza meses fuera de 1..12 (p. ej. mes 10 del año anterior = mes -2).
  const d = new Date(Date.UTC(año, mes - 1, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
};

/** Suma los meses [desde, hasta] (mes 1–12, se admiten valores ≤ 0 para el año anterior). Null si falta alguno. */
export function sumaMeses(meses: LluviaMensual, año: number, desde: number, hasta: number): number | null {
  let total = 0;
  for (let m = desde; m <= hasta; m++) {
    const v = meses[clave(año, m)];
    if (v == null) return null;
    total += v;
  }
  return Math.round(total * 10) / 10;
}

export function lluviaTemporada(meses: LluviaMensual, temporada: number): LluviaTemporada {
  return {
    temporada,
    añoAgricola: sumaMeses(meses, temporada, -2, 9), // oct (T-1) … sep (T)
    primavera: sumaMeses(meses, temporada, 3, 5),
    verano: sumaMeses(meses, temporada, 6, 8),
    otoño: sumaMeses(meses, temporada, 9, 10),
  };
}

/** Lluvia por año natural (solo años completos). */
export function lluviaAnual(meses: LluviaMensual): { año: number; mm: number }[] {
  const años = [...new Set(Object.keys(meses).map((k) => Number(k.slice(0, 4))))].sort((a, b) => a - b);
  return años
    .map((año) => ({ año, mm: sumaMeses(meses, año, 1, 12) }))
    .filter((x): x is { año: number; mm: number } => x.mm != null);
}

/**
 * Traduce una correlación a una frase sencilla. `siSube` y `siBaja` completan
 * "…: cuando llueve más, …" según el signo.
 */
export function leerRelacion(r: number | null, siSube: string, siBaja: string): string {
  if (r == null || Math.abs(r) < 0.2) return 'No se aprecia relación';
  const tendencia = Math.abs(r) < 0.4 ? 'Ligera tendencia' : Math.abs(r) < 0.6 ? 'Tendencia moderada' : 'Tendencia clara';
  return `${tendencia}: cuando llueve más, ${r > 0 ? siSube : siBaja}`;
}

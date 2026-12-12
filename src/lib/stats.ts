import { csvParse } from 'd3-dsv';
import { parseDateEs, parseEuro, parseNumberEs, parsePercent } from './parse';
import type { Entrega, Resumen, Temporada } from './types';

const COLUMNAS = {
  temporada: 'Temporada',
  fecha: 'Fecha',
  kilos: 'Kilos',
  grado: 'Grado %',
  litros: 'Litro aceite',
  molturacion: 'molturacion x Kilo',
  precio: 'Euro x Kilo',
} as const;

/** Convierte el CSV de la hoja "Aceituna Campo" en entregas tipadas. */
export function parseEntregas(csv: string): Entrega[] {
  const filas = csvParse(csv);
  // Nombre real de cada columna en el CSV (sin distinguir mayúsculas ni espacios).
  const col = Object.fromEntries(
    Object.entries(COLUMNAS).map(([key, name]) => {
      const real = filas.columns.find((h) => h.trim().toLowerCase() === name.toLowerCase());
      if (real == null) throw new Error(`Falta la columna "${name}" en el CSV`);
      return [key, real];
    }),
  ) as Record<keyof typeof COLUMNAS, string>;

  return filas
    .filter((f) => Object.values(f).some((v) => v?.trim()))
    .map((f, n) => {
      const temporada = parseNumberEs(f[col.temporada]);
      const kilos = parseNumberEs(f[col.kilos]);
      if (temporada == null || !Number.isInteger(temporada) || kilos == null) {
        throw new Error(`Fila ${n + 2} inválida: ${Object.values(f).join(',')}`);
      }
      return {
        temporada,
        fecha: parseDateEs(f[col.fecha]),
        kilos,
        grado: parsePercent(f[col.grado]),
        litros: parseNumberEs(f[col.litros]),
        molturacionKilo: parseEuro(f[col.molturacion]),
        precioAceite: parseEuro(f[col.precio]),
      };
    });
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** Suma f(e) sobre las entregas en que f no es null; null si ninguna tiene dato. */
function sumDefined(entregas: Entrega[], f: (e: Entrega) => number | null): number | null {
  const vals = entregas.map(f).filter((v): v is number => v != null);
  return vals.length ? sum(vals) : null;
}

/** Primer valor no nulo (los precios son por temporada). */
function first<T>(xs: (T | null)[]): T | null {
  return xs.find((x) => x != null) ?? null;
}

export function resumenTemporada(temporada: number, entregas: Entrega[]): Temporada {
  const ordenadas = [...entregas].sort((a, b) => (a.fecha ?? '').localeCompare(b.fecha ?? ''));
  const kilos = sum(ordenadas.map((e) => e.kilos));
  const litros = sumDefined(ordenadas, (e) => e.litros);

  const conLitros = ordenadas.filter((e) => e.litros != null);
  const kilosConLitros = sum(conLitros.map((e) => e.kilos));
  const rendimiento = litros != null && kilosConLitros > 0 ? (litros / kilosConLitros) * 100 : null;

  const conGrado = ordenadas.filter((e) => e.grado != null);
  const kilosConGrado = sum(conGrado.map((e) => e.kilos));
  const gradoMedio =
    kilosConGrado > 0 ? sum(conGrado.map((e) => e.grado! * e.kilos)) / kilosConGrado : null;

  const costeMolturacion = sumDefined(ordenadas, (e) =>
    e.molturacionKilo != null ? e.molturacionKilo * e.kilos : null,
  );
  const valorAceite = sumDefined(ordenadas, (e) =>
    e.precioAceite != null && e.litros != null ? e.precioAceite * e.litros : null,
  );
  const fechas = ordenadas.map((e) => e.fecha).filter((f): f is string => f != null);

  return {
    temporada,
    entregas: ordenadas,
    numEntregas: ordenadas.length,
    kilos,
    litros,
    rendimiento,
    gradoMedio,
    molturacionKilo: first(ordenadas.map((e) => e.molturacionKilo)),
    precioAceite: first(ordenadas.map((e) => e.precioAceite)),
    costeMolturacion,
    valorAceite,
    beneficio: valorAceite != null && costeMolturacion != null ? valorAceite - costeMolturacion : null,
    primeraFecha: fechas[0] ?? null,
    ultimaFecha: fechas.at(-1) ?? null,
  };
}

/** Agrupa por la columna Temporada, ordenado de más antigua a más reciente. */
export function agruparPorTemporada(entregas: Entrega[]): Temporada[] {
  const grupos = new Map<number, Entrega[]>();
  for (const e of entregas) {
    const g = grupos.get(e.temporada);
    if (g) g.push(e);
    else grupos.set(e.temporada, [e]);
  }
  return [...grupos.entries()]
    .sort(([a], [b]) => a - b)
    .map(([t, es]) => resumenTemporada(t, es));
}

export function resumenGlobal(temporadas: Temporada[]): Resumen {
  if (temporadas.length === 0) throw new Error('No hay temporadas');
  const kilos = sum(temporadas.map((t) => t.kilos));
  const conLitros = temporadas.flatMap((t) => t.entregas).filter((e) => e.litros != null);
  const litros = sum(conLitros.map((e) => e.litros!));
  const kilosConLitros = sum(conLitros.map((e) => e.kilos));
  const porKilos = [...temporadas].sort((a, b) => b.kilos - a.kilos);

  return {
    numTemporadas: temporadas.length,
    numEntregas: sum(temporadas.map((t) => t.numEntregas)),
    kilos,
    litros,
    rendimiento: kilosConLitros > 0 ? (litros / kilosConLitros) * 100 : null,
    mediaKilosTemporada: kilos / temporadas.length,
    mejorTemporada: porKilos[0],
    peorTemporada: porKilos.at(-1)!,
    primeraTemporada: temporadas[0].temporada,
    ultimaTemporada: temporadas.at(-1)!.temporada,
  };
}

/**
 * Eje continuo de años entre la primera y la última temporada; los años sin
 * recogida aparecen con null para que las gráficas muestren el hueco.
 */
export function ejeTemporadas<T>(
  temporadas: Temporada[],
  valor: (t: Temporada) => T | null,
): { años: number[]; valores: (T | null)[] } {
  if (temporadas.length === 0) return { años: [], valores: [] };
  const porAño = new Map(temporadas.map((t) => [t.temporada, t]));
  const desde = temporadas[0].temporada;
  const hasta = temporadas.at(-1)!.temporada;
  const años = Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i);
  return { años, valores: años.map((a) => (porAño.has(a) ? valor(porAño.get(a)!) : null)) };
}

/** Coeficiente de correlación de Pearson ignorando pares con null. Null si < 3 pares. */
export function pearson(xs: (number | null)[], ys: (number | null)[]): number | null {
  const pares = xs
    .map((x, i) => [x, ys[i]] as const)
    .filter((p): p is readonly [number, number] => p[0] != null && p[1] != null);
  if (pares.length < 3) return null;
  const mx = sum(pares.map((p) => p[0])) / pares.length;
  const my = sum(pares.map((p) => p[1])) / pares.length;
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (const [x, y] of pares) {
    num += (x - mx) * (y - my);
    dx += (x - mx) ** 2;
    dy += (y - my) ** 2;
  }
  return dx === 0 || dy === 0 ? null : num / Math.sqrt(dx * dy);
}

/**
 * Días transcurridos desde el 1 de octubre del año de la temporada hasta la
 * fecha dada. Permite comparar en qué momento de la campaña se recoge.
 */
export function diaDeCampaña(fechaIso: string, temporada: number): number {
  const inicio = Date.UTC(temporada, 9, 1);
  const [y, m, d] = fechaIso.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - inicio) / 86_400_000);
}

/** Formateadores es-ES. useGrouping 'always' para que 7668 salga como 7.668. */
const nf = (min: number, max: number) =>
  new Intl.NumberFormat('es-ES', { minimumFractionDigits: min, maximumFractionDigits: max, useGrouping: 'always' });

const entero = nf(0, 0);
const decimal = nf(0, 1);
const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always' });
const fecha = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const guard = <T,>(f: (n: T) => string) => (n: T | null | undefined) => (n == null ? '—' : f(n));

export const fmtEntero = guard((n: number) => entero.format(n));
export const fmtDecimal = guard((n: number) => decimal.format(n));
export const fmtKg = guard((n: number) => `${decimal.format(n)} kg`);
/** Litros con un decimal fijo (54 → 54,0) para alinear columnas. */
export const fmtLitrosTabla = guard((n: number) => nf(1, 1).format(n));
export const fmtLitros = guard((n: number) => `${decimal.format(n)} l`);
export const fmtPct = guard((n: number) => `${nf(1, 1).format(n)} %`);
export const fmtEuros = guard((n: number) => euros.format(n));
export const fmtFecha = guard((iso: string) => fecha.format(new Date(`${iso}T00:00:00Z`)));

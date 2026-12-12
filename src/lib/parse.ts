/** Utilidades para valores en formato español ("1.234,5", "14,62%", "0,1600 €", "5/01/2026"). */

/** "1.234,5" → 1234.5. Devuelve null si está vacío o no es un número. */
export function parseNumberEs(raw: string | undefined): number | null {
  if (raw == null) return null;
  const s = raw.replace(/[\s €%]/g, '').replace(/\./g, '').replace(',', '.');
  if (s === '') return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** "14,62%" → 14.62 (en puntos porcentuales). */
export const parsePercent = parseNumberEs;

/** "0,1600 €" → 0.16 */
export const parseEuro = parseNumberEs;

/** "5/01/2026" → "2026-01-05" (ISO, sin zona horaria). Null si vacío o inválido. */
export function parseDateEs(raw: string | undefined): string | null {
  const m = raw?.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const [, d, mo, y] = m;
  const day = Number(d);
  const month = Number(mo);
  const date = new Date(Date.UTC(Number(y), month - 1, day));
  if (date.getUTCDate() !== day || date.getUTCMonth() !== month - 1) return null;
  return `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

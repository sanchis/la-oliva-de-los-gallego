import { describe, expect, it } from 'vitest';
import { parseDateEs, parseEuro, parseNumberEs, parsePercent } from './parse';

describe('parseo en formato español', () => {
  it('números con coma decimal y punto de miles', () => {
    expect(parseNumberEs('139,5')).toBe(139.5);
    expect(parseNumberEs('1.234,56')).toBe(1234.56);
    expect(parseNumberEs('283')).toBe(283);
  });

  it('porcentajes y euros', () => {
    expect(parsePercent('14,62%')).toBe(14.62);
    expect(parseEuro('0,1600 €')).toBe(0.16);
    expect(parseEuro('8,60 €')).toBe(8.6);
  });

  it('vacíos e inválidos → null', () => {
    expect(parseNumberEs('')).toBeNull();
    expect(parseNumberEs(undefined)).toBeNull();
    expect(parseNumberEs('abc')).toBeNull();
  });

  it('fechas d/mm/yyyy → ISO', () => {
    expect(parseDateEs('5/01/2026')).toBe('2026-01-05');
    expect(parseDateEs('15/12/2025')).toBe('2025-12-15');
    expect(parseDateEs('31/02/2020')).toBeNull();
    expect(parseDateEs('')).toBeNull();
  });
});

import { fmtEuros, fmtKg, fmtPct } from './format';

describe('formato es-ES', () => {
  it('agrupa miles siempre y usa coma decimal', () => {
    expect(fmtKg(7668)).toBe('7.668 kg');
    expect(fmtPct(16.644)).toBe('16,6 %');
    expect(fmtEuros(591.2).replace(/\s/g, ' ')).toBe('591,20 €');
    expect(fmtKg(null)).toBe('—');
  });
});

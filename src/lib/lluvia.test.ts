import { describe, expect, it } from 'vitest';
import lluvia from '../data/lluvia.json';
import { lluviaAnual, lluviaTemporada, sumaMeses } from './lluvia';

const meses: Record<string, number> = {};
for (let y = 2019; y <= 2020; y++) for (let m = 1; m <= 12; m++) meses[`${y}-${String(m).padStart(2, '0')}`] = m;

describe('agregados de lluvia', () => {
  it('suma rangos de meses, incluido el año anterior', () => {
    expect(sumaMeses(meses, 2020, 3, 5)).toBe(12);
    // oct, nov, dic de 2019 (10+11+12) + ene…sep de 2020 (45)
    expect(sumaMeses(meses, 2020, -2, 9)).toBe(78);
  });

  it('null si falta algún mes', () => {
    expect(sumaMeses(meses, 2019, -2, 9)).toBeNull();
    expect(lluviaTemporada(meses, 2021).primavera).toBeNull();
  });

  it('por temporada separa estaciones', () => {
    expect(lluviaTemporada(meses, 2020)).toEqual({
      temporada: 2020,
      añoAgricola: 78,
      primavera: 12,
      verano: 21,
      otoño: 19,
    });
  });

  it('anual solo con años completos', () => {
    expect(lluviaAnual({ ...meses, '2021-01': 5 })).toEqual([
      { año: 2019, mm: 78 },
      { año: 2020, mm: 78 },
    ]);
  });
});

describe('datos reales (src/data/lluvia.json)', () => {
  it('totales anuales plausibles para el clima de Alicante (80–900 mm)', () => {
    const anual = lluviaAnual(lluvia.meses);
    expect(anual.length).toBeGreaterThan(20);
    for (const { mm } of anual) {
      expect(mm).toBeGreaterThan(80);
      expect(mm).toBeLessThan(900);
    }
  });
});

import { leerRelacion } from './lluvia';

describe('leerRelacion', () => {
  it('frases según intensidad y signo', () => {
    expect(leerRelacion(0.02, 'más kilos', 'menos kilos')).toBe('No se aprecia relación');
    expect(leerRelacion(null, 'a', 'b')).toBe('No se aprecia relación');
    expect(leerRelacion(0.31, 'más kilos', 'menos kilos')).toBe('Ligera tendencia: cuando llueve más, más kilos');
    expect(leerRelacion(-0.41, 'más grado', 'menos grado')).toBe('Tendencia moderada: cuando llueve más, menos grado');
  });
});

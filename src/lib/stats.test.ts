import { describe, expect, it } from 'vitest';
import { entregas, resumen, temporadas } from './data';
import { agruparPorTemporada, ejeTemporadas, parseEntregas, pearson } from './stats';

const CSV = `Temporada,Fecha,Kilos,Grado %,Litro aceite,molturacion x Kilo,Euro x Kilo
2001,9/11/2001,100,"20%","20",,
2001,30/11/2001,100,"10%","10","0,1000 €","3,00 €"
1999,26/11/1999,"139,5","18,7%",,,
2003,1/11/2003,50,,,,`;

describe('parseEntregas', () => {
  it('tipa las filas y deja null los vacíos', () => {
    const es = parseEntregas(CSV);
    expect(es).toHaveLength(4);
    expect(es[2]).toEqual({
      temporada: 1999,
      fecha: '1999-11-26',
      kilos: 139.5,
      grado: 18.7,
      litros: null,
      molturacionKilo: null,
      precioAceite: null,
    });
  });

  it('acepta \\r\\n y comas dentro de comillas', () => {
    const es = parseEntregas('Temporada,Fecha,Kilos,Grado %,Litro aceite,molturacion x Kilo,Euro x Kilo\r\n2020,1/11/2020,"1.234,5","20%","246,9","0,1250 €","3,00 €"\r\n');
    expect(es).toHaveLength(1);
    expect(es[0].kilos).toBe(1234.5);
    expect(es[0].precioAceite).toBe(3);
  });

  it('falla con columnas o filas inválidas', () => {
    expect(() => parseEntregas('Temporada,Kilos\n2001,1')).toThrow(/Falta la columna/);
    expect(() => parseEntregas(CSV.replace('2003,', 'x,'))).toThrow(/Fila 5/);
  });
});

describe('agruparPorTemporada', () => {
  const ts = agruparPorTemporada(parseEntregas(CSV));

  it('ordena por temporada y agrega', () => {
    expect(ts.map((t) => t.temporada)).toEqual([1999, 2001, 2003]);
    const t = ts[1];
    expect(t.numEntregas).toBe(2);
    expect(t.kilos).toBe(200);
    expect(t.litros).toBe(30);
    expect(t.rendimiento).toBeCloseTo(15);
    expect(t.gradoMedio).toBeCloseTo(15);
    expect(t.costeMolturacion).toBeCloseTo(10);
    expect(t.valorAceite).toBeCloseTo(30);
    expect(t.beneficio).toBeCloseTo(20);
    expect(t.primeraFecha).toBe('2001-11-09');
    expect(t.ultimaFecha).toBe('2001-11-30');
  });

  it('sin datos opcionales → null', () => {
    const t = ts[0];
    expect(t.litros).toBeNull();
    expect(t.rendimiento).toBeNull();
    expect(t.valorAceite).toBeNull();
    expect(t.beneficio).toBeNull();
    expect(ts[2].gradoMedio).toBeNull();
  });

  it('ejeTemporadas rellena huecos con null', () => {
    expect(ejeTemporadas(ts, (t) => t.kilos)).toEqual({
      años: [1999, 2000, 2001, 2002, 2003],
      valores: [139.5, null, 200, null, 50],
    });
  });
});

describe('pearson', () => {
  it('correlación perfecta, inversa y nula', () => {
    expect(pearson([1, 2, 3], [2, 4, 6])).toBeCloseTo(1);
    expect(pearson([1, 2, 3], [3, 2, 1])).toBeCloseTo(-1);
    expect(pearson([1, 2, 3], [5, 5, 5])).toBeNull();
  });

  it('ignora pares con null y exige al menos 3', () => {
    expect(pearson([1, null, 2, 3], [2, 9, 4, 6])).toBeCloseTo(1);
    expect(pearson([1, 2], [1, 2])).toBeNull();
  });
});

describe('datos reales (src/data/aceituna.csv)', () => {
  it('temporada 2025: 4 entregas, 1225 kg, 196,78 l', () => {
    const t = temporadas.find((t) => t.temporada === 2025)!;
    expect(t.numEntregas).toBe(4);
    expect(t.kilos).toBe(1225);
    expect(t.litros).toBeCloseTo(196.78);
    expect(t.ultimaFecha).toBe('2026-01-05');
  });

  it('cada entrega con litros tiene un rendimiento plausible (5–30 %)', () => {
    const fuera = entregas
      .filter((e) => e.litros != null)
      .filter((e) => {
        const r = (e.litros! / e.kilos) * 100;
        return r < 5 || r > 30;
      });
    expect(fuera).toEqual([]);
  });

  it('los litros cuadran con kilos × grado (±1,5 l)', () => {
    const descuadres = entregas
      .filter((e) => e.litros != null && e.grado != null)
      .filter((e) => Math.abs((e.kilos * e.grado!) / 100 - e.litros!) > 1.5);
    expect(descuadres).toEqual([]);
  });

  it('resumen global coherente', () => {
    expect(resumen.numEntregas).toBe(entregas.length);
    expect(resumen.primeraTemporada).toBe(1999);
    expect(resumen.mejorTemporada.kilos).toBeGreaterThanOrEqual(resumen.peorTemporada.kilos);
  });
});

import { diaDeCampaña } from './stats';

describe('diaDeCampaña', () => {
  it('cuenta días desde el 1 de octubre de la temporada', () => {
    expect(diaDeCampaña('2025-10-01', 2025)).toBe(0);
    expect(diaDeCampaña('2025-11-01', 2025)).toBe(31);
    expect(diaDeCampaña('2026-01-05', 2025)).toBe(96);
  });
});

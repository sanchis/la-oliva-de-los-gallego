import type { ChartSpec, Punto } from './chart-spec';
import { fmtFecha } from './format';
import { diaDeCampaña, ejeTemporadas } from './stats';
import type { LluviaTemporada } from './lluvia';
import type { Temporada } from './types';

const media = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const definidos = (xs: (number | null)[]) => xs.filter((x): x is number => x != null);

/** Construye las especificaciones de todas las gráficas a partir de las temporadas. */
export function especificaciones(temporadas: Temporada[], lluvia: LluviaTemporada[]) {
  const xMin = temporadas[0].temporada;
  const xMax = temporadas.at(-1)!.temporada;
  const linea = (valor: (t: Temporada) => number | null): Punto[] => {
    const { años, valores } = ejeTemporadas(temporadas, valor);
    return años.map((x, i) => ({ x, y: valores[i] }));
  };
  const barras = (valor: (t: Temporada) => number | null) => {
    const { años, valores } = ejeTemporadas(temporadas, valor);
    return { etiquetas: años.map(String), valores };
  };

  /** Dispersión lluvia (X) frente a una medida de la temporada (Y). */
  function dispersion(
    nombre: string,
    unidad: ChartSpec['unidad'],
    x: (l: LluviaTemporada) => number | null,
    y: (t: Temporada) => number | null,
  ): ChartSpec {
    const datos: Punto[] = temporadas.flatMap((t) => {
      const l = lluvia.find((l) => l.temporada === t.temporada);
      const vx = l ? x(l) : null;
      const vy = y(t);
      return vx == null || vy == null ? [] : [{ x: vx, y: vy, nota: `Temporada ${t.temporada}` }];
    });
    return {
      ejeX: 'lineal',
      unidadX: 'mm',
      unidad,
      yDesdeCero: unidad !== '%',
      series: [{ nombre: `${nombre} (mm)`, color: 'serie-3', tipo: 'scatter', datos }],
    };
  }

  const kilos = barras((t) => t.kilos);
  const litros = barras((t) => t.litros);
  const valor = barras((t) => t.valorAceite);
  const coste = barras((t) => t.costeMolturacion);
  const entregas = temporadas.flatMap((t) => t.entregas);

  const graficas = {
    kilos: {
      ejeX: 'categoria',
      etiquetas: kilos.etiquetas,
      unidad: 'kg',
      series: [{ nombre: 'Kilos', color: 'serie-1', tipo: 'bar', datos: kilos.valores }],
      referencia: { nombre: 'Media', valor: media(definidos(kilos.valores)) },
    },
    litros: {
      ejeX: 'categoria',
      etiquetas: litros.etiquetas,
      unidad: 'l',
      series: [{ nombre: 'Litros', color: 'serie-2', tipo: 'bar', datos: litros.valores }],
      referencia: { nombre: 'Media', valor: media(definidos(litros.valores)) },
    },
    rendimiento: {
      ejeX: 'lineal',
      xMin,
      xMax,
      unidad: '%',
      yDesdeCero: false,
      series: [
        { nombre: 'Media de la temporada', color: 'serie-1', tipo: 'line', datos: linea((t) => t.gradoMedio) },
        {
          nombre: 'Cada entrega',
          color: 'serie-2',
          tipo: 'scatter',
          datos: entregas
            .filter((e) => e.grado != null)
            .map((e) => ({ x: e.temporada, y: e.grado, nota: `${fmtFecha(e.fecha)}, ${e.kilos} kg` })),
        },
      ],
    },
    precio: {
      ejeX: 'lineal',
      xMin,
      xMax,
      unidad: '€/kg',
      series: [{ nombre: 'Precio del aceite', color: 'serie-2', tipo: 'line', datos: linea((t) => t.precioAceite) }],
    },
    economia: {
      ejeX: 'categoria',
      etiquetas: valor.etiquetas,
      unidad: '€',
      series: [
        { nombre: 'Valor del aceite (estimado)', color: 'serie-2', tipo: 'bar', datos: valor.valores },
        { nombre: 'Coste de molturación', color: 'serie-1', tipo: 'bar', datos: coste.valores },
      ],
    },
    calendario: {
      ejeX: 'lineal',
      xMin,
      xMax,
      unidad: 'dia',
      yDesdeCero: false,
      series: [
        {
          nombre: 'Entrega',
          color: 'serie-1',
          tipo: 'scatter',
          datos: entregas
            .filter((e) => e.fecha != null)
            .map((e) => ({ x: e.temporada, y: diaDeCampaña(e.fecha!, e.temporada), nota: `${e.kilos} kg` })),
        },
      ],
    },
    lluvia: {
      ejeX: 'categoria',
      etiquetas: lluvia.map((l) => String(l.temporada)),
      unidad: 'mm',
      series: [{ nombre: 'Lluvia', color: 'serie-3', tipo: 'bar', datos: lluvia.map((l) => l.añoAgricola) }],
      referencia: { nombre: 'Media', valor: media(definidos(lluvia.map((l) => l.añoAgricola))) },
    },
    lluviaKilos: dispersion('Lluvia de los 12 meses antes', 'kg', (l) => l.añoAgricola, (t) => t.kilos),
    lluviaGrado: dispersion('Lluvia de septiembre y octubre', '%', (l) => l.otoño, (t) => t.gradoMedio),
  } satisfies Record<string, ChartSpec>;

  return graficas;
}

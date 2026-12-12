/**
 * Descripción serializable (JSON) de una gráfica. Se genera en build y el
 * script de cliente la convierte en configuración de Chart.js, aplicando
 * colores del tema y formateadores es-ES (las funciones no se serializan).
 */
export type Unidad = 'kg' | 'l' | '%' | '€' | '€/kg' | 'dia';
export type ColorSerie = 'serie-1' | 'serie-2' | 'serie-3';

export interface Punto {
  x: number;
  y: number | null;
  /** Texto extra para el tooltip (p. ej. la fecha de la entrega). */
  nota?: string;
}

export interface Serie {
  nombre: string;
  color: ColorSerie;
  tipo: 'bar' | 'line' | 'scatter';
  /** Barras: valores alineados con `etiquetas`. Línea/dispersión: puntos {x, y}. */
  datos: (number | null)[] | Punto[];
}

export interface ChartSpec {
  /** 'categoria' para barras por temporada; 'lineal' para líneas y dispersión. */
  ejeX: 'categoria' | 'lineal';
  etiquetas?: string[];
  xMin?: number;
  xMax?: number;
  unidad: Unidad;
  series: Serie[];
  /** Línea de referencia discontinua (p. ej. la media). */
  referencia?: { nombre: string; valor: number };
  yDesdeCero?: boolean;
}

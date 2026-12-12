/** Una entrega de aceituna en la almazara (una fila del CSV). */
export interface Entrega {
  temporada: number;
  /** Fecha ISO "YYYY-MM-DD". */
  fecha: string | null;
  kilos: number;
  /** Rendimiento graso en % (p. ej. 14.62). */
  grado: number | null;
  litros: number | null;
  /** Coste de molturación en € por kilo de aceituna. */
  molturacionKilo: number | null;
  /** Precio del aceite en € por kilo. */
  precioAceite: number | null;
}

export interface Temporada {
  temporada: number;
  entregas: Entrega[];
  numEntregas: number;
  kilos: number;
  /** Suma de litros de las entregas con dato; null si ninguna lo tiene. */
  litros: number | null;
  /** Litros / kilos (%) sobre las entregas con litros. */
  rendimiento: number | null;
  /** Grado medio ponderado por kilos. */
  gradoMedio: number | null;
  molturacionKilo: number | null;
  precioAceite: number | null;
  /** Kilos × €/kg de molturación (entregas con dato). */
  costeMolturacion: number | null;
  /** Litros × precio del aceite (aproximación). */
  valorAceite: number | null;
  /** Valor del aceite − coste de molturación. */
  beneficio: number | null;
  primeraFecha: string | null;
  ultimaFecha: string | null;
}

export interface Resumen {
  numTemporadas: number;
  numEntregas: number;
  kilos: number;
  litros: number;
  rendimiento: number | null;
  mediaKilosTemporada: number;
  mejorTemporada: Temporada;
  peorTemporada: Temporada;
  primeraTemporada: number;
  ultimaTemporada: number;
}

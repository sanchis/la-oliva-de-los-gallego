import csv from '../data/aceituna.csv?raw';
import { agruparPorTemporada, parseEntregas, resumenGlobal } from './stats';

/** Datos cargados en tiempo de build. */
export const entregas = parseEntregas(csv);
export const temporadas = agruparPorTemporada(entregas);
export const resumen = resumenGlobal(temporadas);

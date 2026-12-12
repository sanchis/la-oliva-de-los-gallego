import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  ScatterController,
  Tooltip,
  type ChartConfiguration,
  type ChartDataset,
  type Plugin,
} from 'chart.js';
import type { ChartSpec, Punto, Unidad } from '../lib/chart-spec';

// Registro selectivo: solo lo que usamos entra en el bundle.
Chart.register(
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  ScatterController,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
);

// ---------- Formato es-ES ----------

const nf = (max: number) =>
  new Intl.NumberFormat('es-ES', { maximumFractionDigits: max, useGrouping: 'always' });
const n0 = nf(0);
const n1 = nf(1);
const n2 = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fechaCorta = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', timeZone: 'UTC' });

/** Día de campaña (días desde el 1 de octubre) → "15 nov". */
const diaATexto = (dias: number) => fechaCorta.format(new Date(Date.UTC(2001, 9, 1 + dias)));

function formatear(valor: number, unidad: Unidad, eje = false): string {
  switch (unidad) {
    case 'kg':
      return `${n0.format(valor)} kg`;
    case 'l':
      return `${(eje ? n0 : n1).format(valor)} l`;
    case '%':
      return `${n1.format(valor)} %`;
    case '€':
      return `${n0.format(valor)} €`;
    case '€/kg':
      return `${n2.format(valor)} €/kg`;
    case 'dia':
      return diaATexto(valor);
    case 'mm':
      return `${n0.format(valor)} mm`;
  }
}

// ---------- Tema ----------

type Tema = Record<'ink' | 'ink2' | 'grid' | 'axis' | 'surface' | 'serie-1' | 'serie-2' | 'serie-3', string>;

function leerTema(): Tema {
  const css = getComputedStyle(document.documentElement);
  const v = (n: string) => css.getPropertyValue(n).trim();
  return {
    ink: v('--ink'),
    ink2: v('--ink-2'),
    grid: v('--grid'),
    axis: v('--axis'),
    surface: v('--surface'),
    'serie-1': v('--serie-1'),
    'serie-2': v('--serie-2'),
    'serie-3': v('--serie-3'),
  };
}

// ---------- Línea de referencia (media) ----------

interface OpcionesReferencia {
  valor?: number;
  texto?: string;
  color?: string;
  fondo?: string;
}

declare module 'chart.js' {
  interface PluginOptionsByType<TType> {
    referencia?: OpcionesReferencia;
  }
}

const pluginReferencia: Plugin = {
  id: 'referencia',
  afterDatasetsDraw(chart, _args, opts: OpcionesReferencia) {
    if (opts?.valor == null) return;
    const { ctx, chartArea, scales } = chart;
    const y = scales.y.getPixelForValue(opts.valor);
    if (y < chartArea.top || y > chartArea.bottom) return;
    ctx.save();
    ctx.strokeStyle = opts.color ?? '#666';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(chartArea.left, y);
    ctx.lineTo(chartArea.right, y);
    ctx.stroke();
    if (opts.texto) {
      // Etiqueta encima de la línea con un halo del color de la superficie:
      // se lee sobre las barras sin tapar su silueta.
      ctx.setLineDash([]);
      ctx.font = '12px system-ui, sans-serif';
      const x = chartArea.left + 6;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3;
      ctx.strokeStyle = opts.fondo ?? '#fff';
      ctx.strokeText(opts.texto, x, y - 5);
      ctx.fillStyle = opts.color ?? '#666';
      ctx.fillText(opts.texto, x, y - 5);
    }
    ctx.restore();
  },
};

// ---------- Spec → Chart.js ----------

function construir(spec: ChartSpec, tema: Tema): ChartConfiguration {
  const lineal = spec.ejeX === 'lineal';
  const variasSeries = spec.series.length > 1;

  const datasets = spec.series.map((s): ChartDataset => {
    const color = tema[s.color];
    if (s.tipo === 'bar') {
      return {
        type: 'bar',
        label: s.nombre,
        data: s.datos as (number | null)[],
        backgroundColor: color,
        hoverBackgroundColor: color,
        borderRadius: { topLeft: 4, topRight: 4, bottomLeft: 0, bottomRight: 0 },
        borderSkipped: 'start',
        maxBarThickness: 24,
        // Hueco de 2px entre barras contiguas del mismo grupo.
        borderColor: tema.surface,
        borderWidth: variasSeries ? { left: 1, right: 1 } : 0,
      };
    }
    const puntos = s.datos as Punto[];
    const esLinea = s.tipo === 'line';
    return {
      type: esLinea ? 'line' : 'scatter',
      label: s.nombre,
      data: puntos as never,
      borderColor: color,
      backgroundColor: color,
      borderWidth: esLinea ? 2 : 0,
      borderCapStyle: 'round',
      borderJoinStyle: 'round',
      spanGaps: false,
      showLine: esLinea,
      pointRadius: 4,
      pointHoverRadius: 6,
      pointHitRadius: 10,
      pointBorderColor: tema.surface,
      pointBorderWidth: 2,
      order: esLinea ? 0 : 1,
    } as ChartDataset;
  });

  const ticks = { color: tema.ink2, font: { size: 12 } };

  return {
    type: 'bar',
    data: { labels: spec.etiquetas, datasets },
    plugins: [pluginReferencia],
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      interaction: lineal ? { mode: 'nearest', intersect: true } : { mode: 'index', intersect: false },
      scales: {
        x: lineal
          ? {
              type: 'linear',
              min: spec.xMin,
              max: spec.xMax,
              grid: { display: false },
              border: { color: tema.axis },
              // Años sin separador de miles.
              title: spec.unidadX
                ? { display: true, text: spec.series[0]?.nombre ?? '', color: tema.ink2 }
                : undefined,
              ticks: {
                ...ticks,
                precision: 0,
                maxRotation: 0,
                maxTicksLimit: 7,
                callback: (v) => (spec.unidadX ? formatear(Number(v), spec.unidadX, true) : String(v)),
              },
            }
          : {
              type: 'category',
              grid: { display: false },
              border: { color: tema.axis },
              ticks: { ...ticks, autoSkip: true, maxRotation: 0 },
            },
        y: {
          beginAtZero: spec.yDesdeCero ?? true,
          grid: { color: tema.grid, lineWidth: 1 },
          border: { display: false },
          ticks: {
            ...ticks,
            maxTicksLimit: 6,
            callback: (v) => formatear(Number(v), spec.unidad, true),
          },
        },
      },
      plugins: {
        legend: {
          display: variasSeries,
          position: 'top',
          align: 'start',
          labels: { color: tema.ink2, usePointStyle: true, pointStyle: 'rectRounded', boxWidth: 10, boxHeight: 10 },
        },
        tooltip: {
          backgroundColor: tema.surface,
          titleColor: tema.ink,
          bodyColor: tema.ink,
          borderColor: tema.axis,
          borderWidth: 1,
          padding: 10,
          boxPadding: 4,
          usePointStyle: true,
          filter: (item) => item.parsed.y != null,
          callbacks: {
            title: (items) => {
              const it = items[0];
              if (!it) return '';
              if (spec.unidadX) return (it.raw as Punto).nota ?? '';
              return lineal ? `Temporada ${it.parsed.x}` : `Temporada ${it.label}`;
            },
            label: (item) => {
              if (spec.unidadX) {
                return `${formatear(item.parsed.x as number, spec.unidadX)} · ${formatear(item.parsed.y as number, spec.unidad)}`;
              }
              const nota = (item.raw as Punto | undefined)?.nota;
              const valor = formatear(item.parsed.y as number, spec.unidad);
              return `${item.dataset.label}: ${valor}${nota ? ` (${nota})` : ''}`;
            },
          },
        },
        referencia: spec.referencia
          ? {
              valor: spec.referencia.valor,
              texto: `${spec.referencia.nombre}: ${formatear(spec.referencia.valor, spec.unidad)}`,
              color: tema.ink2,
              fondo: tema.surface,
            }
          : {},
      },
    },
  };
}

// ---------- Montaje ----------

const instancias: Chart[] = [];

function pintarTodas() {
  instancias.splice(0).forEach((c) => c.destroy());
  const tema = leerTema();
  document.querySelectorAll<HTMLCanvasElement>('canvas[data-chart]').forEach((canvas) => {
    const spec = JSON.parse(canvas.dataset.chart!) as ChartSpec;
    instancias.push(new Chart(canvas, construir(spec, tema)));
  });
}

pintarTodas();
// Al cambiar el modo claro/oscuro del sistema, se repintan con los nuevos colores.
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', pintarTodas);

import { useEffect, useRef } from "react";
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  DoughnutController,
  Filler,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
  type ChartConfiguration,
} from "chart.js";
import { cn } from "@helpers/cn";
import { SLICE, type Tone } from "./tones";

ChartJS.register(LineController, BarController, DoughnutController, LineElement, BarElement, ArcElement, PointElement, CategoryScale, LinearScale, Filler, Tooltip, Legend);

const DOT: Record<Tone, string> = {
  primary: "bg-primary",
  secondary: "bg-secondary",
  success: "bg-success",
  danger: "bg-danger",
  pending: "bg-pending",
  warning: "bg-warning",
};

const PALETTE: Tone[] = ["primary", "pending", "success", "warning", "danger", "secondary"];
const pick = (i: number) => PALETTE[i % PALETTE.length];

interface Series {
  label: string;
  data: number[];
  color?: Tone;
  /** garis putus-putus tanpa isian (pembanding) */
  dashed?: boolean;
}

export interface ChartData {
  type: "line" | "area" | "bar" | "doughnut";
  labels: string[];
  series: Series[];
  /** warna per irisan donut */
  colors?: Tone[];
  stacked?: boolean;
  prefix?: string;
  suffix?: string;
}

interface Props extends ChartData {
  height?: number;
  legend?: boolean;
  /** teks tengah donut */
  center?: string;
  centerLabel?: string;
  className?: string;
}

const colorsOf = (d: ChartData) => (d.type === "doughnut" ? d.labels.map((_, i) => d.colors?.[i] ?? pick(i)) : d.series.map((s, i) => s.color ?? pick(i)));

function legendOf(d: ChartData) {
  const colors = colorsOf(d);
  if (d.type !== "doughnut") return d.series.map((s, i) => ({ label: s.label, color: colors[i], value: undefined as string | undefined }));
  const data = d.series[0]?.data ?? [];
  const total = data.reduce((a, b) => a + b, 0);

  return d.labels.map((label, i) => ({ label, color: colors[i], value: total ? `${Math.round(((data[i] ?? 0) / total) * 100)}%` : undefined }));
}

/** Warna token yang sudah di-resolve browser, karena canvas tidak mengerti var()/color-mix() */
function readPalette(host: HTMLElement) {
  const probe = document.createElement("i");
  probe.style.display = "none";
  host.append(probe);
  const read = (value: string) => ((probe.style.color = value), getComputedStyle(probe).color);
  const mix = (token: string, pct: number) => read(`color-mix(in oklab, var(--color-${token}) ${pct}%, transparent)`);
  const palette = {
    solid: Object.fromEntries(PALETTE.map((t) => [t, read(`var(--color-${t})`)])) as Record<Tone, string>,
    tint: Object.fromEntries(PALETTE.map((t) => [t, mix(t, 14)])) as Record<Tone, string>,
    slice: Object.fromEntries(PALETTE.map((t) => [t, mix(t, 40)])) as Record<Tone, string>,
    sliceLine: Object.fromEntries(PALETTE.map((t) => [t, mix(t, 90)])) as Record<Tone, string>,
    foreground: read("var(--color-foreground)"),
    muted: mix("foreground", 65),
    grid: mix("foreground", 10),
    border: mix("foreground", 12),
    card: read("var(--color-card)"),
    popover: read("var(--color-popover)"),
    font: getComputedStyle(host).fontFamily,
  };
  probe.remove();

  return palette;
}

type Palette = ReturnType<typeof readPalette>;

function configOf(d: ChartData, p: Palette): ChartConfiguration {
  const colors = colorsOf(d);
  const format = (v: unknown) => `${d.prefix ?? ""}${Number(v).toLocaleString()}${d.suffix ?? ""}`;
  const base = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 400 },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: p.popover,
        titleColor: p.foreground,
        bodyColor: p.muted,
        borderColor: p.border,
        borderWidth: 1,
        padding: 10,
        cornerRadius: 10,
        caretSize: 0,
        usePointStyle: true,
        boxWidth: 8,
        boxHeight: 8,
        boxPadding: 4,
        titleFont: { weight: 500 as const },
        callbacks: {
          label: (ctx: { label: string; parsed: number | { y: number }; dataset: { label?: string } }) =>
            d.type === "doughnut" ? ` ${ctx.label}: ${format(ctx.parsed)}` : ` ${ctx.dataset.label}: ${format((ctx.parsed as { y: number }).y)}`,
        },
      },
    },
  };

  if (d.type === "doughnut") {
    return {
      type: "doughnut",
      data: {
        labels: d.labels,
        datasets: [
          {
            data: d.series[0]?.data ?? [],
            backgroundColor: colors.map((c) => p.slice[c]),
            borderColor: colors.map((c) => p.sliceLine[c]),
            borderWidth: 1,
            borderRadius: 4,
            spacing: 4,
            hoverOffset: 4,
          },
        ],
      },
      options: { ...base, cutout: "85%", layout: { padding: 8 } },
    } as ChartConfiguration;
  }

  const datasets = d.series.map((s, i) => {
    const c = colors[i];
    const top = !d.stacked || i === d.series.length - 1;

    return d.type === "bar"
      ? {
          label: s.label,
          data: s.data,
          backgroundColor: p.slice[c],
          borderColor: p.sliceLine[c],
          borderWidth: 1,
          borderSkipped: d.stacked && i > 0 ? "bottom" : false,
          borderRadius: top ? { topLeft: 4, topRight: 4, bottomLeft: 0, bottomRight: 0 } : 0,
          maxBarThickness: 28,
          categoryPercentage: 0.6,
          barPercentage: 0.85,
        }
      : {
          label: s.label,
          data: s.data,
          borderColor: p.solid[c],
          backgroundColor: d.type === "area" && !s.dashed ? p.tint[c] : p.solid[c],
          fill: d.type === "area" && !s.dashed && "origin",
          tension: 0.4,
          borderWidth: 2,
          borderDash: s.dashed ? [4, 4] : [],
          pointRadius: 0,
          pointHoverRadius: 4,
          pointHoverBorderWidth: 2,
          pointHoverBackgroundColor: p.card,
          pointHoverBorderColor: p.solid[c],
        };
  });
  const ticks = { color: p.muted, font: { size: 12 }, padding: 8 };

  return {
    type: d.type === "bar" ? "bar" : "line",
    data: { labels: d.labels, datasets },
    options: {
      ...base,
      interaction: { mode: "index", intersect: false },
      scales: {
        x: { stacked: d.stacked, grid: { display: false }, border: { display: false }, ticks },
        y: {
          stacked: d.stacked,
          beginAtZero: true,
          grid: { color: p.grid, drawTicks: false },
          border: { display: false, dash: [4, 4] },
          ticks: { ...ticks, maxTicksLimit: 5, callback: format },
        },
      },
    },
  } as ChartConfiguration;
}

/** Chart.js yang mengikuti token tema (warna diperbarui saat tema/mode berganti) */
export default function Chart({ height, legend = true, center, centerLabel, className, ...data }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const chart = useRef<{ update: (d: ChartData) => void; destroy: () => void } | null>(null);
  const json = JSON.stringify(data);
  const doughnut = data.type === "doughnut";

  useEffect(() => {
    const el = canvas.current!;
    const host = el.parentElement ?? el;
    let current = JSON.parse(json) as ChartData;
    let palette = readPalette(host);
    ChartJS.defaults.font.family = palette.font;
    let instance = new ChartJS(el, configOf(current, palette));

    const redraw = () => {
      const next = configOf(current, palette);
      if (next.type === (instance.config as ChartConfiguration).type) {
        instance.data = next.data;
        instance.options = next.options ?? {};
        instance.update();
      } else {
        instance.destroy();
        instance = new ChartJS(el, next);
      }
    };
    const observer = new MutationObserver(() => {
      const fresh = readPalette(host);
      if (JSON.stringify(fresh) === JSON.stringify(palette)) return;
      palette = fresh;
      redraw();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "data-skin", "style"] });
    chart.current = {
      update: (d) => ((current = d), redraw()),
      destroy: () => (observer.disconnect(), instance.destroy()),
    };

    return () => chart.current?.destroy();
    // dibuat sekali; perubahan data lewat effect di bawah
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => chart.current?.update(JSON.parse(json)), [json]);

  return (
    <div data-midone="chart" data-type={data.type} className={cn("flex w-full flex-col gap-4", className)}>
      <div className="relative w-full" style={{ height: height ?? (doughnut ? 200 : 260) }}>
        <canvas ref={canvas} />
        {center && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            {centerLabel && <span className="text-xs text-muted-foreground">{centerLabel}</span>}
            <span className="mt-0.5 text-2xl font-medium tracking-tight text-foreground">{center}</span>
          </div>
        )}
      </div>
      {legend && (
        <ul className={doughnut ? "flex w-full flex-col gap-2.5" : "flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs"}>
          {legendOf(data).map((item) => (
            <li key={item.label} className="flex items-center gap-2 text-muted-foreground">
              <span className={cn("size-2.5 shrink-0 rounded-full", data.type === "line" || data.type === "area" ? DOT[item.color] : cn("border", SLICE[item.color]))} />
              {item.label}
              {item.value && <span className="ms-auto font-medium text-foreground">{item.value}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

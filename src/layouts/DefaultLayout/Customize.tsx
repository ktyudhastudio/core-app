import { Check, Moon, SwatchBook, Sun } from "lucide-react";
import { SEGMENT, SEGMENTED } from "@components/ui/Segmented";
import Sheet from "@components/ui/Sheet";
import { COLOR_THEMES, LAYOUTS, SKINS, type Layout, type Skin } from "@constants/theme";
import { useTheme } from "@context/ThemeContext";
import { cn } from "@helpers/cn";

type Look = Skin | Layout;

/** Posisi panel isi tiap miniatur: x, y, lebar, tinggi */
const PANEL: Record<Look, [number, number, number, number]> = {
  rubick: [32, 5, 83, 66],
  icewall: [35, 13, 80, 58],
  tinker: [33, 14, 82, 57],
  enigma: [35, 20, 80, 51],
  side: [32, 5, 83, 66],
  top: [5, 15, 110, 56],
};

const MENU_ROWS = [32, 40, 48, 56];

/** Kartu & garis grafik mini di dalam panel miniatur */
function panelContent(x: number, y: number, w: number, h: number) {
  const chartH = Math.round((h - 21) * 0.5);
  const lowerY = y + 10 + chartH + 3;
  const half = (w - 13) / 2;
  const card = { rx: 2, className: "fill-card stroke-border", strokeWidth: 0.6 };
  const lineX = x + 8;
  const lineW = w - 16;
  const base = y + 10 + chartH - 3;
  const line = [0, 0.35, 0.2, 0.55, 0.45, 0.8, 1].map((v, i) => `${lineX + (lineW * i) / 6},${base - v * (chartH - 8)}`).join(" ");

  return {
    rects: [
      { x: x + 5, y: y + 4, width: Math.min(22, w - 10), height: 2.5, rx: 1.25, className: "fill-foreground/20" },
      { x: x + 5, y: y + 10, width: w - 10, height: chartH, ...card },
      { x: x + 5, y: lowerY, width: half, height: y + h - 5 - lowerY, ...card },
      { x: x + 8 + half, y: lowerY, width: half, height: y + h - 5 - lowerY, ...card },
    ],
    line,
  };
}

const CONTENT = Object.fromEntries(Object.entries(PANEL).map(([look, box]) => [look, panelContent(...box)])) as Record<Look, ReturnType<typeof panelContent>>;

function PanelContent({ look }: { look: Look }) {
  return (
    <>
      {CONTENT[look].rects.map((r, i) => (
        <rect key={i} {...r} />
      ))}
      <polyline points={CONTENT[look].line} fill="none" className="stroke-primary/70" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round" />
    </>
  );
}

const OPTION =
  "group flex cursor-pointer flex-col gap-2 rounded-control text-start text-sm text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring aria-pressed:text-foreground hover:text-foreground";
const THUMB =
  "block overflow-hidden rounded-[0.6rem] border border-border transition-shadow group-hover:border-input group-aria-pressed:border-primary group-aria-pressed:ring-1 group-aria-pressed:ring-primary";

function SkinThumb({ skin }: { skin: Skin }) {
  if (skin === "enigma")
    return (
      <>
        <rect width="120" height="76" className="fill-primary/8 dark:fill-frame" />
        <rect x="4" y="4" width="112" height="11" rx="3" className="fill-primary dark:fill-background dark:stroke-border" strokeWidth="0.6" />
        <rect x="8" y="8.25" width="11" height="2.5" rx="1.25" className="fill-white/80" />
        <rect x="36" y="8.25" width="22" height="2.5" rx="1.25" className="fill-white/35" />
        <line x1="29.5" y1="19" x2="29.5" y2="76" className="stroke-primary/15" strokeWidth="0.8" />
        <rect x="5" y="22" width="21" height="8" rx="4" className="fill-card stroke-border" strokeWidth="0.6" />
        <rect x="9" y="24.75" width="11" height="2.5" rx="1.25" className="fill-primary/60" />
        {MENU_ROWS.slice(1).map((y) => (
          <rect key={y} x="9" y={y} width="14" height="2.5" rx="1.25" className="fill-primary/25" />
        ))}
        <rect x="35" y="20" width="80" height="51" rx="5" className="fill-background stroke-border" strokeWidth="0.6" />
      </>
    );
  const [px, py, pw, ph] = PANEL[skin];

  return (
    <>
      <rect width="120" height="76" className="fill-primary dark:fill-frame" />
      <rect x="8" y="7" width="13" height="3" rx="1.5" className="fill-white/80" />
      {skin === "icewall" && <line x1="29.5" y1="0" x2="29.5" y2="76" className="stroke-white/15" strokeWidth="0.8" />}
      {skin === "icewall" && <rect x="35" y="6" width="22" height="2.5" rx="1.25" className="fill-white/35" />}
      {skin === "tinker" && <rect x="28" y="12" width="12" height="52" rx="4" className="fill-white/15" />}
      {skin === "rubick" ? (
        <rect x="5" y="20" width="32" height="8" rx="4" className="fill-background" />
      ) : (
        <rect x="5" y="20" width="21" height="8" rx="4" className="fill-white/20 stroke-white/35" strokeWidth="0.6" />
      )}
      <rect x="9" y="22.75" width="11" height="2.5" rx="1.25" className={skin === "rubick" ? "fill-primary/60" : "fill-white/80"} />
      {MENU_ROWS.slice(1).map((y) => (
        <rect key={y} x="9" y={y} width="14" height="2.5" rx="1.25" className="fill-white/30" />
      ))}
      <rect x={px} y={skin === "tinker" ? 5 : py} width={pw} height={skin === "tinker" ? 66 : ph} rx="5" className="fill-background" />
      {skin === "icewall" && <path d="M35.5 17 C35.5 21 31 21.5 31 24 S35.5 27 35.5 31 Z" className="fill-background" />}
      {skin === "tinker" && <rect x="37" y="8.5" width="74" height="4" rx="1.5" className="fill-card stroke-border" strokeWidth="0.6" />}
    </>
  );
}

function LayoutThumb({ layout }: { layout: Layout }) {
  return (
    <>
      <rect width="120" height="76" className="fill-primary dark:fill-frame" />
      {layout === "side" ? (
        <>
          <rect x="8" y="7" width="13" height="3" rx="1.5" className="fill-white/80" />
          <rect x="5" y="20" width="32" height="8" rx="4" className="fill-background" />
          <rect x="9" y="22.75" width="11" height="2.5" rx="1.25" className="fill-primary/60" />
          {MENU_ROWS.slice(1).map((y) => (
            <rect key={y} x="9" y={y} width="14" height="2.5" rx="1.25" className="fill-white/30" />
          ))}
          <rect x="32" y="5" width="83" height="66" rx="5" className="fill-background" />
        </>
      ) : (
        <>
          <rect x="7" y="7" width="11" height="3" rx="1.5" className="fill-white/80" />
          <rect x="23" y="4" width="20" height="13" rx="4" className="fill-background" />
          <rect x="28" y="7.25" width="10" height="2.5" rx="1.25" className="fill-primary/60" />
          {[49, 64, 79].map((x) => (
            <rect key={x} x={x} y="7.25" width="10" height="2.5" rx="1.25" className="fill-white/30" />
          ))}
          <rect x="5" y="15" width="110" height="56" rx="5" className="fill-background" />
        </>
      )}
    </>
  );
}

/** Tombol melayang + sheet Customize: tema, layout, warna, mode */
export default function Customize() {
  const { skin, layout, colorTheme, dark, set } = useTheme();

  return (
    <Sheet
      title="Customize"
      description="Try each theme and layout. Your choice is kept in this browser."
      side="right"
      className="w-[22rem] max-w-[calc(100vw-1rem)]"
      trigger={(props) => (
        <button
          {...props}
          className="fixed end-5 bottom-5 z-50 flex h-10 cursor-pointer items-center gap-2 rounded-full border border-border bg-card ps-3.5 pe-4 text-sm text-foreground shadow-popup outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring"
        >
          <SwatchBook className="size-4 text-primary" />
          Customize
        </button>
      )}
    >
      <div className="flex flex-col gap-6">
        <section>
          <h3 className="mb-2 text-xs text-muted-foreground">Theme</h3>
          <div className="grid grid-cols-2 gap-3">
            {SKINS.map((s) => (
              <button key={s.value} type="button" aria-pressed={skin === s.value} className={OPTION} onClick={() => set({ skin: s.value })}>
                <span className={THUMB}>
                  <svg viewBox="0 0 120 76" className="block w-full" aria-hidden="true">
                    <SkinThumb skin={s.value} />
                    <PanelContent look={s.value} />
                  </svg>
                </span>
                <span className="flex items-center justify-between px-0.5">
                  {s.label}
                  {skin === s.value && <Check className="size-3.5 text-primary" />}
                </span>
              </button>
            ))}
          </div>
        </section>
        <section>
          <h3 className="mb-2 text-xs text-muted-foreground">Layout</h3>
          <div className="grid grid-cols-2 gap-3">
            {LAYOUTS.map((l) => (
              <button key={l.value} type="button" aria-pressed={layout === l.value} className={OPTION} onClick={() => set({ layout: l.value })}>
                <span className={THUMB}>
                  <svg viewBox="0 0 120 76" className="block w-full" aria-hidden="true">
                    <LayoutThumb layout={l.value} />
                    <PanelContent look={l.value} />
                  </svg>
                </span>
                <span className="flex items-center justify-between px-0.5">
                  {l.label}
                  {layout === l.value && <Check className="size-3.5 text-primary" />}
                </span>
              </button>
            ))}
          </div>
        </section>
        <section>
          <h3 className="mb-2 text-xs text-muted-foreground">Color</h3>
          <div className="flex flex-wrap gap-2.5 p-1">
            {COLOR_THEMES.map((c) => (
              <button
                key={c.value}
                type="button"
                data-theme={c.value}
                aria-pressed={colorTheme === c.value}
                aria-label={c.label}
                title={c.label}
                className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-primary aria-pressed:ring-offset-2 aria-pressed:ring-offset-popover"
                onClick={() => set({ colorTheme: c.value })}
              >
                {colorTheme === c.value && <Check className="size-3.5" />}
              </button>
            ))}
          </div>
        </section>
        <section>
          <h3 className="mb-2 text-xs text-muted-foreground">Mode</h3>
          <div role="tablist" aria-label="Mode" className={SEGMENTED}>
            <button type="button" role="tab" aria-selected={!dark} className={cn(SEGMENT, "h-8")} onClick={() => set({ dark: false })}>
              <span className="flex items-center gap-1.5">
                <Sun className="size-3.5" />
                Light
              </span>
            </button>
            <button type="button" role="tab" aria-selected={dark} className={cn(SEGMENT, "h-8")} onClick={() => set({ dark: true })}>
              <span className="flex items-center gap-1.5">
                <Moon className="size-3.5" />
                Dark
              </span>
            </button>
          </div>
        </section>
      </div>
    </Sheet>
  );
}

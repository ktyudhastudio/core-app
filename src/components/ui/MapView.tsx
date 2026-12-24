import { useEffect, useRef } from "react";
import { Focus, Minus, Plus } from "lucide-react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { cn } from "@helpers/cn";

export interface MapMarker {
  lng: number;
  lat: number;
  title: string;
  description?: string;
}

interface Options {
  markers?: MapMarker[];
  center?: [number, number];
  zoom?: number;
  /** tampilkan jalan kecil, bangunan, label kota, dsb. */
  detailed?: boolean;
  labels?: boolean;
  styles?: { light: string; dark: string };
}

interface Props extends Options {
  controls?: boolean;
  className?: string;
}

const STYLES = { light: "https://tiles.openfreemap.org/styles/positron", dark: "https://tiles.openfreemap.org/styles/dark" };
const DETAIL = /path|minor|pier|railway|boundary|building|aeroway|airport|highway-name|shield|waterway|landuse|landcover|park|label_other|label_village|label_town|label_state|label_country|water_name/;
const JAKARTA: [number, number] = [106.8456, -6.2088];

const STYLE = {
  marker: "group flex size-4 cursor-pointer items-center justify-center rounded-full outline-none",
  dot: "size-4 rounded-full border border-primary/90 bg-card bg-linear-to-r from-primary/40 to-primary/40 shadow-control ring-4 ring-primary/12 transition-transform group-hover:scale-110 group-data-[state=open]:scale-125",
  card: "absolute bottom-full left-1/2 mb-3 hidden w-max max-w-56 -translate-x-1/2 flex-col gap-0.5 rounded-control border border-border bg-popover text-foreground px-3 py-2 text-start shadow-popup group-data-[state=open]:flex",
  cardTitle: "text-sm font-medium text-foreground",
  cardText: "text-xs text-muted-foreground",
  control:
    "flex size-8 cursor-pointer items-center justify-center text-muted-foreground hover:bg-accent hover:text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset [&>svg]:size-4",
};

/** Peta MapLibre yang mengikuti mode terang/gelap */
function createMap(container: HTMLElement, initial: Options) {
  let options = initial;
  const isDark = () => !!container.closest(".dark");
  const styleUrl = () => (isDark() ? (options.styles ?? STYLES).dark : (options.styles ?? STYLES).light);
  let dark = isDark();
  const map = new maplibregl.Map({ container, style: styleUrl(), center: options.center ?? JAKARTA, zoom: options.zoom ?? 10, attributionControl: { compact: true } });
  let markers: maplibregl.Marker[] = [];
  const closeAll = () => markers.forEach((m) => (m.getElement().dataset.state = "closed"));

  const draw = () => {
    markers.forEach((m) => m.remove());
    markers = (options.markers ?? []).map((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = STYLE.marker;
      button.dataset.midonePart = "marker";
      button.dataset.state = "closed";
      button.setAttribute("aria-label", item.title);
      const dot = Object.assign(document.createElement("span"), { className: STYLE.dot });
      const card = Object.assign(document.createElement("span"), { className: STYLE.card });
      card.dataset.midonePart = "marker-card";
      card.append(Object.assign(document.createElement("span"), { className: STYLE.cardTitle, textContent: item.title }));
      if (item.description) card.append(Object.assign(document.createElement("span"), { className: STYLE.cardText, textContent: item.description }));
      button.append(dot, card);
      button.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = button.dataset.state !== "open";
        closeAll();
        button.dataset.state = open ? "open" : "closed";
      });

      return new maplibregl.Marker({ element: button, anchor: "center" }).setLngLat([item.lng, item.lat]).addTo(map);
    });
  };

  const fit = (animate = true) => {
    const list = options.markers ?? [];
    if (options.center || list.length === 0) map.flyTo({ center: options.center ?? JAKARTA, zoom: options.zoom ?? 10, animate });
    else if (list.length === 1) map.flyTo({ center: [list[0].lng, list[0].lat], zoom: options.zoom ?? 13, animate });
    else map.fitBounds(list.reduce((b, m) => b.extend([m.lng, m.lat]), new maplibregl.LngLatBounds()), { padding: 60, maxZoom: 14, animate });
  };

  draw();
  if (!options.center) fit(false);
  map.once("load", () => container.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show"));
  map.on("click", closeAll);
  map.on("styledata", () => {
    for (const layer of map.getStyle()?.layers ?? []) {
      const hide = (!options.detailed && DETAIL.test(layer.id)) || (options.labels === false && layer.type === "symbol");
      if (hide && map.getLayoutProperty(layer.id, "visibility") !== "none") map.setLayoutProperty(layer.id, "visibility", "none");
    }
  });
  const observer = new MutationObserver(() => {
    if (isDark() === dark) return;
    dark = isDark();
    map.setStyle(styleUrl());
  });
  observer.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ["class"] });

  return {
    zoomIn: () => map.zoomIn(),
    zoomOut: () => map.zoomOut(),
    fit: () => fit(),
    update: (next: Options) => ((options = next), draw()),
    destroy: () => (observer.disconnect(), map.remove()),
  };
}

export default function MapView({ className, controls = true, ...options }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<ReturnType<typeof createMap> | null>(null);
  const markers = JSON.stringify(options.markers ?? []);

  useEffect(() => {
    map.current = createMap(container.current!, options);

    return () => map.current?.destroy();
    // dibuat sekali; marker diperbarui lewat effect di bawah
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => map.current?.update({ ...options, markers: JSON.parse(markers) }), [markers]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div data-midone="map" className={cn("relative isolate h-80 w-full overflow-hidden rounded-box border border-border bg-muted", className)}>
      <div ref={container} className="size-full" />
      {controls && (
        <div className="absolute end-3 top-3 z-10 flex flex-col divide-y divide-border overflow-hidden rounded-control border border-border bg-popover shadow-popup">
          <button type="button" aria-label="Zoom in" onClick={() => map.current?.zoomIn()} className={STYLE.control}>
            <Plus />
          </button>
          <button type="button" aria-label="Zoom out" onClick={() => map.current?.zoomOut()} className={STYLE.control}>
            <Minus />
          </button>
          <button type="button" aria-label="Show all" onClick={() => map.current?.fit()} className={STYLE.control}>
            <Focus />
          </button>
        </div>
      )}
    </div>
  );
}

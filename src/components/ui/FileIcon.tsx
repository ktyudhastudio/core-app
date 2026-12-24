import { cn } from "@helpers/cn";

const KIND_BY_EXT: Record<string, Kind> = {
  pdf: "pdf",
  doc: "doc",
  docx: "doc",
  txt: "doc",
  md: "doc",
  rtf: "doc",
  odt: "doc",
  pages: "doc",
  xls: "sheet",
  xlsx: "sheet",
  csv: "sheet",
  ods: "sheet",
  numbers: "sheet",
  ppt: "slide",
  pptx: "slide",
  key: "slide",
  odp: "slide",
  zip: "archive",
  rar: "archive",
  "7z": "archive",
  gz: "archive",
  tar: "archive",
};

type Kind = "pdf" | "doc" | "sheet" | "slide" | "archive" | "file";

const STYLE = {
  size: { sm: "w-9", md: "w-12", lg: "w-16" },
  tagSize: { sm: "px-1 py-px text-[0.5rem]", md: "px-1.5 py-0.5 text-[0.625rem]", lg: "px-2 py-0.5 text-xs" },
  kind: {
    pdf: "border-danger/30 bg-linear-to-r from-danger/12 to-danger/12 text-danger",
    doc: "border-primary/30 bg-linear-to-r from-primary/12 to-primary/12 text-primary",
    sheet: "border-success/30 bg-linear-to-r from-success/12 to-success/12 text-success",
    slide: "border-pending/30 bg-linear-to-r from-pending/12 to-pending/12 text-pending",
    archive: "border-warning/30 bg-linear-to-r from-warning/12 to-warning/12 text-warning",
    file: "border-secondary/30 bg-linear-to-r from-secondary/12 to-secondary/12 text-secondary",
  },
};

function describe(name = "") {
  const dot = name.lastIndexOf(".");
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase() : "";

  return { kind: KIND_BY_EXT[ext] ?? "file", ext: ext.slice(0, 4).toUpperCase() };
}

interface Props {
  name?: string;
  /** pratinjau gambar menggantikan ikon halaman */
  src?: string;
  folder?: boolean;
  /** teks label pengganti ekstensi */
  label?: string;
  size?: keyof typeof STYLE.size;
  className?: string;
}

/** Ikon dokumen/folder dengan label ekstensi berwarna */
export default function FileIcon({ name, src, folder, label, size = "md", className }: Props) {
  const { kind, ext } = describe(name);

  return (
    <div data-midone="file-icon" className={cn("relative inline-flex shrink-0", STYLE.size[size], className)}>
      {folder ? (
        <svg viewBox="0 0 40 32" className="w-full overflow-visible [&_*]:[vector-effect:non-scaling-stroke]">
          <path className="fill-muted stroke-input" strokeWidth="1" d="M0 5a3 3 0 0 1 3-3h10l4 4h20a3 3 0 0 1 3 3v19a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3Z" />
          <path className="fill-card stroke-input" strokeWidth="1" d="M0 11a3 3 0 0 1 3-3h34a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3Z" />
        </svg>
      ) : (
        <>
          <div className="relative aspect-[4/5] w-full">
            {src ? (
              <img src={src} alt={name ?? ""} className="size-full rounded-item object-cover" />
            ) : (
              <svg viewBox="0 0 40 50" className="size-full overflow-visible [&_*]:[vector-effect:non-scaling-stroke]">
                <path className="fill-card stroke-input" strokeWidth="1" d="M6 1h20l13 13v30a5 5 0 0 1-5 5H6a5 5 0 0 1-5-5V6a5 5 0 0 1 5-5Z" />
                <path className="fill-muted stroke-input" strokeWidth="1" strokeLinejoin="round" d="M26 1v8a5 5 0 0 0 5 5h8" />
              </svg>
            )}
          </div>
          {!src && (label ?? ext) && (
            <span
              className={cn(
                "absolute -start-1 bottom-[18%] rounded-[calc(var(--radius-item)*0.5)] border bg-card font-semibold tracking-normal uppercase",
                STYLE.tagSize[size],
                STYLE.kind[kind],
              )}
            >
              {label ?? ext}
            </span>
          )}
        </>
      )}
    </div>
  );
}

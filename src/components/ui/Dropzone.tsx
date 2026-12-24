import { useEffect, useRef, useState, type DragEvent } from "react";
import { CloudUpload, X } from "lucide-react";
import { cn } from "@helpers/cn";
import { formatBytes } from "@helpers/format";
import FileIcon from "./FileIcon";

interface Props {
  files: File[];
  onChange: (files: File[]) => void;
  multiple?: boolean;
  accept?: string;
  /** batas ukuran per file (KB); yang lebih besar ditolak dan dilaporkan lewat onReject */
  maxSizeKb?: number;
  onReject?: (message: string) => void;
  disabled?: boolean;
  error?: string;
  className?: string;
}

/** Pratinjau gambar memakai object URL yang dilepas saat file dibuang */
function Preview({ file }: { file: File }) {
  const [src, setSrc] = useState<string>();

  useEffect(() => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setSrc(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  return <FileIcon name={file.name} src={src} size="sm" />;
}

/** Area seret-lepas file dengan daftar pratinjau */
export default function Dropzone({ files, onChange, multiple, accept, maxSizeKb, onReject, disabled, error, className }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const add = (picked: FileList | File[]) => {
    const list = [...picked];
    const fits = maxSizeKb ? list.filter((f) => f.size <= maxSizeKb * 1024) : list;
    if (fits.length < list.length) onReject?.(`Files larger than ${formatBytes(maxSizeKb! * 1024)} were skipped.`);
    onChange(multiple ? [...files, ...fits] : fits.slice(0, 1));
    if (input.current) input.current.value = "";
  };

  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    if (!disabled) add(e.dataTransfer.files);
  };

  return (
    <div data-midone="dropzone" className={cn("flex flex-col gap-3", className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        aria-invalid={error ? true : undefined}
        onClick={() => !disabled && input.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), input.current?.click())}
        onDragOver={(e) => (e.preventDefault(), setOver(true))}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-control border border-dashed border-input bg-card px-4 py-8 text-center outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring aria-disabled:pointer-events-none aria-disabled:opacity-50 aria-invalid:border-danger",
          over && "border-primary bg-primary/5",
        )}
      >
        <CloudUpload className="size-6 text-muted-foreground" />
        <p className="text-sm">
          <span className="font-medium text-primary">Click to choose</span> <span className="text-muted-foreground">or drag {multiple ? "files" : "a file"} here</span>
        </p>
        {maxSizeKb && <p className="text-xs text-muted-foreground">Up to {formatBytes(maxSizeKb * 1024)} each</p>}
        <input ref={input} type="file" hidden multiple={multiple} accept={accept} onChange={(e) => e.target.files && add(e.target.files)} />
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      {files.length > 0 && (
        <ul className="flex flex-col gap-1">
          {files.map((file, i) => (
            <li key={`${file.name}-${file.size}-${i}`} className="flex items-center gap-3 rounded-control p-2 hover:bg-accent">
              <Preview file={file} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
                <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
              </div>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                disabled={disabled}
                onClick={() => onChange(files.filter((_, j) => j !== i))}
                className="flex size-7 cursor-pointer items-center justify-center rounded-item text-muted-foreground outline-none hover:bg-card hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring [&>svg]:size-4"
              >
                <X />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

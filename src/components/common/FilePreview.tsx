import { useId, useState } from "react";
import { createPortal } from "react-dom";
import { Copy, Download, Maximize2, Minimize2, Share2, X } from "lucide-react";
import * as dialog from "@zag-js/dialog";
import { normalizeProps, useMachine } from "@zag-js/react";
import useSwipeDown from "@hooks/useSwipeDown";
import ShareMenu from "@components/common/ShareMenu";
import { buttonClass } from "@components/ui/Button";
import FileIcon from "@components/ui/FileIcon";
import { cn } from "@helpers/cn";
import { copyText } from "@helpers/clipboard";
import { formatBytes, formatDate } from "@helpers/format";
import type { StoredFile } from "@services/storage/file/interfaces/file.type";

const ACTION =
  "flex cursor-pointer flex-col items-center gap-1.5 rounded-item border border-border bg-card px-2 py-3 text-xs font-medium outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring [&>svg]:size-5";

type Kind = "image" | "video" | "audio" | "embed" | "none";

/** Jenis pratinjau yang bisa ditampilkan peramban untuk file ini */
const kindOf = ({ content_type: type }: StoredFile): Kind => {
  if (type.startsWith("image/")) return "image";
  if (type.startsWith("video/")) return "video";
  if (type.startsWith("audio/")) return "audio";
  if (type === "application/pdf" || type.startsWith("text/")) return "embed";

  return "none";
};

function Body({ file }: { file: StoredFile }) {
  switch (kindOf(file)) {
    case "image":
      return <img src={file.url} alt={file.name} className="size-full object-contain" />;
    case "video":
      return <video src={file.url} controls className="size-full object-contain" />;
    case "audio":
      return <audio src={file.url} controls className="w-4/5" />;
    case "embed":
      return <iframe src={file.url} title={file.name} className="size-full border-0 bg-card" />;
    default:
      return (
        <div className="flex flex-col items-center gap-3 text-center">
          <FileIcon name={file.name} size="lg" />
          <p className="text-sm text-muted-foreground">No preview for this file type.</p>
        </div>
      );
  }
}

/** Modal pratinjau file; bingkai berrasio tetap agar tata letak tidak melompat antar file */
export default function FilePreview({ file, onClose, onShare }: { file: StoredFile | null; onClose: () => void; onShare?: (file: StoredFile) => void }) {
  const service = useMachine(dialog.machine, { id: useId(), open: !!file, onOpenChange: (d) => !d.open && onClose() });
  const api = dialog.connect(service, normalizeProps);
  const [maximized, setMaximized] = useState(false);
  const swipe = useSwipeDown(onClose);

  return createPortal(
    file && (
      <div className="contents">
        <div {...api.getBackdropProps()} className="fixed inset-0 z-70 bg-overlay backdrop-blur-xs data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <div {...api.getPositionerProps()} className={cn("fixed inset-0 z-70 flex items-center justify-center", maximized ? "p-2" : "p-4", "max-md:items-end max-md:p-0")}>
          <div
            {...api.getContentProps()}
            data-midone="file-preview"
            style={swipe.style}
            className={cn(
              "relative flex w-full flex-col gap-4 rounded-box border border-border bg-popover p-4 text-foreground shadow-popup outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
              maximized ? "h-full" : "max-w-4xl", "max-md:h-auto max-md:rounded-b-none max-md:rounded-t-box max-md:border-b-0 max-md:data-[state=open]:slide-in-from-bottom max-md:pb-6",
            )}
          >
            <div {...swipe.handle} aria-hidden className="-mt-2 -mb-2 flex h-7 cursor-grab touch-none items-center justify-center md:hidden">
              <div className="h-1.5 w-11 rounded-full bg-border" />
            </div>
            <div className="flex items-start justify-between gap-3 ps-1">
              <div className="min-w-0 leading-tight">
                <h2 {...api.getTitleProps()} className="truncate text-base font-medium" title={file.name}>
                  {file.name}
                </h2>
                <p {...api.getDescriptionProps()} className="mt-1 text-xs text-muted-foreground">
                  {formatBytes(file.size)} · {formatDate(file.last_modified)}
                  {file.folder && ` · /${file.folder}`}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <div className="flex items-center gap-2 max-md:hidden">
                <button type="button" className={buttonClass({ size: "sm", look: "outline", variant: "ghost" })} onClick={() => copyText(file.url)}>
                  <Copy />
                  Copy link
                </button>
                {onShare && (
                  <ShareMenu
                    file={file}
                    onSendWithCore={onShare}
                    trigger={(props) => (
                      <button {...props} className={buttonClass({ size: "sm", look: "outline", variant: "ghost" })}>
                        <Share2 />
                        Share
                      </button>
                    )}
                  />
                )}
                <a href={file.url} download={file.name} className={buttonClass({ size: "sm", look: "outline", variant: "ghost" })}>
                  <Download />
                  Download
                </a>
                </div>
                <button type="button" aria-label={maximized ? "Restore" : "Maximize"} onClick={() => setMaximized(!maximized)} className="max-md:hidden flex size-8 cursor-pointer items-center justify-center rounded-control text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring [&>svg]:size-4">
                  {maximized ? <Minimize2 /> : <Maximize2 />}
                </button>
                <button
                  {...api.getCloseTriggerProps()}
                  aria-label="Close"
                  className="flex size-8 cursor-pointer items-center justify-center rounded-control text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring [&>svg]:size-4"
                >
                  <X />
                </button>
              </div>
            </div>
            <div className={cn("flex w-full items-center justify-center overflow-hidden rounded-control border border-border bg-muted/50", maximized ? "min-h-0 flex-1" : "aspect-16/10 max-h-[70vh]")}>
              <Body file={file} />
            </div>
            <div className="grid grid-cols-3 gap-2 md:hidden">
              <button type="button" className={ACTION} onClick={() => copyText(file.url)}>
                <Copy />
                Copy link
              </button>
              {onShare ? (
                <ShareMenu
                  file={file}
                  onSendWithCore={onShare}
                  trigger={(props) => (
                    <button {...props} className={ACTION}>
                      <Share2 />
                      Share
                    </button>
                  )}
                />
              ) : (
                <span />
              )}
              <a href={file.url} download={file.name} className={ACTION}>
                <Download />
                Download
              </a>
            </div>
          </div>
        </div>
      </div>
    ),
    document.body,
  );
}

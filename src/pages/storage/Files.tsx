import useCan from "@hooks/useCan";
import StateView from "@components/common/StateView";
import Skeleton from "@components/ui/Skeleton";
import { useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Copy, Folder, Share2, Upload } from "lucide-react";
import PageMeta from "@components/common/PageMeta";
import FilePreview from "@components/common/FilePreview";
import ShareFile from "@modules/storage/ShareFile";
import FormSheet from "@components/common/FormSheet";
import ShareMenu from "@components/common/ShareMenu";
import RowActions, { IconAction } from "@components/common/RowActions";
import Box, { BOX_PANEL, PANEL } from "@components/ui/Box";
import Button from "@components/ui/Button";
import Checkbox from "@components/ui/Checkbox";
import ConfirmDialog from "@components/ui/ConfirmDialog";
import Dropzone from "@components/ui/Dropzone";
import FileIcon from "@components/ui/FileIcon";
import { toaster } from "@components/ui/Toaster";
import { cn } from "@helpers/cn";
import { copyText } from "@helpers/clipboard";
import { formatBytes, formatDate } from "@helpers/format";
import useDeleteFile from "@services/storage/file/hooks/useDeleteFile";
import useGetFiles from "@services/storage/file/hooks/useGetFiles";
import useReplaceFile from "@services/storage/file/hooks/useReplaceFile";
import useUploadFile from "@services/storage/file/hooks/useUploadFile";
import type { StoredFile } from "@services/storage/file/interfaces/file.type";
import useGetFolders from "@services/storage/folder/hooks/useGetFolders";

export default function FilesPage() {
  const can = useCan();
  const [params, setParams] = useSearchParams();
  const folder = params.get("folder") ?? "";
  const [recursive, setRecursive] = useState(false);
  const { data, loading, error } = useGetFiles(folder, recursive);
  const folders = useGetFolders(folder);
  const { uploadFile, pending: uploading } = useUploadFile();
  const { replaceFile, pending: replacing } = useReplaceFile();
  const { deleteFile, pending: removing } = useDeleteFile();
  const [deleting, setDeleting] = useState<StoredFile | null>(null);
  const [preview, setPreview] = useState<StoredFile | null>(null);
  const [sharing, setSharing] = useState<StoredFile | null>(null);
  const replacer = useRef<HTMLInputElement>(null);
  const [target, setTarget] = useState<StoredFile | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [queue, setQueue] = useState<File[]>([]);
  const [rejected, setRejected] = useState<string>();

  /** Satu per satu; yang gagal tetap di antrean agar bisa dicoba lagi */
  const upload = async () => {
    const failed: File[] = [];
    for (const file of queue) {
      const result = await uploadFile(file, folder);
      if (result.error) {
        failed.push(file);
        toaster.error({ title: `Couldn't upload ${file.name}`, description: result.fields.file ?? result.error });
      }
    }

    setQueue(failed);
    if (failed.length < queue.length) toaster.success({ title: `${queue.length - failed.length} file(s) uploaded` });
    if (!failed.length) setUploadOpen(false);
  };

  const replace = async (file?: File) => {
    if (!file || !target) return;
    const result = await replaceFile(target.name, target.folder, file);
    if (replacer.current) replacer.current.value = "";
    if (result.error) return toaster.error({ title: "Couldn't replace the file", description: result.fields.file ?? result.error });

    toaster.success({ title: "File replaced", description: target.name });
  };

  const remove = async () => {
    if (!deleting) return;
    const result = await deleteFile(deleting.name, deleting.folder);
    if (result.error) return toaster.error({ title: "Couldn't delete", description: result.error });

    toaster.success({ title: "File deleted" });
    setDeleting(null);
  };

  const open = (name: string) => setParams(name ? { folder: name } : {});

  return (
    <>
      <PageMeta title="Files" />
      <input ref={replacer} type="file" hidden onChange={(e) => replace(e.target.files?.[0])} />
      <Box className={cn("flex flex-col gap-2 p-2 pt-2", BOX_PANEL)}>
        <div className="flex min-h-8 flex-wrap items-center justify-between gap-3 px-3">
          <div className="flex items-baseline gap-3">
            <h1 className="font-medium text-foreground">Files</h1>
            <span className="text-xs text-muted-foreground">{folder ? `/${folder}` : "Root folder"}</span>
          </div>
          {can("storage-files upload") && (
            <Button size="sm" onClick={() => (setQueue([]), setRejected(undefined), setUploadOpen(true))}>
              <Upload />
              Upload
            </Button>
          )}
        </div>
        <div className={cn("overflow-hidden", PANEL)}>
          <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
            {folder && (
              <Button size="sm" look="outline" variant="ghost" onClick={() => open(folder.includes("/") ? folder.slice(0, folder.lastIndexOf("/")) : "")}>
                Up one level
              </Button>
            )}
            {folders.data?.map((name) => (
              <Button key={name} size="sm" look="outline" variant="ghost" onClick={() => open(`${folder ? `${folder}/` : ""}${name}`)}>
                <Folder />
                {name}
              </Button>
            ))}
            <Checkbox className="ms-auto" label="Include subfolders" checked={recursive} onCheckedChange={(on) => setRecursive(on === true)} />
          </div>
          {error ? (
            <StateView kind="error" title="Couldn't load files" text={error} />
          ) : !data?.length ? (
            loading ? (
              <ul className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6" role="status" aria-label="Loading">
                {Array.from({ length: 8 }, (_, i) => (
                  <li key={i} className="overflow-hidden rounded-control border border-border bg-card">
                    <Skeleton className="aspect-4/3 w-full rounded-none" />
                    <div className="flex flex-col gap-2 p-3">
                      <Skeleton className="h-3.5 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <StateView title="No files in this folder" text="Upload a file to get started." />
            )
          ) : (
            <ul className={cn("grid grid-cols-2 gap-3 p-4 transition-opacity sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6", (loading || replacing) && "opacity-60")}>
              {data.map((file) => (
                <li key={`${file.folder}/${file.name}`} className="group relative flex flex-col overflow-hidden rounded-control border border-border bg-card shadow-control">
                  <button
                    type="button"
                    aria-label={`Preview ${file.name}`}
                    onClick={() => setPreview(file)}
                    className="flex aspect-4/3 w-full cursor-pointer items-center justify-center overflow-hidden bg-muted/50 outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
                  >
                    {file.content_type.startsWith("image/") ? (
                      <img src={file.url} alt="" loading="lazy" className="size-full object-cover" />
                    ) : (
                      <FileIcon name={file.name} size="lg" />
                    )}
                  </button>
                  <div className="min-w-0 border-t border-border p-3 leading-tight">
                    <p className="truncate text-sm font-medium text-foreground" title={file.name}>
                      {file.name}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatBytes(file.size)} · {formatDate(file.last_modified)}
                    </p>
                    {file.folder && <p className="mt-0.5 truncate text-xs text-muted-foreground">/{file.folder}</p>}
                  </div>
                  <div className="absolute end-1.5 top-1.5 flex gap-0 rounded-control max-md:[&_button]:size-7 md:end-2 md:top-2 md:gap-0.5 border border-border bg-popover p-0.5 opacity-0 shadow-control transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 max-md:opacity-100">
                    <RowActions onDelete={can("storage-files delete") ? () => setDeleting(file) : undefined}>
                      <IconAction label="Copy link" onClick={() => copyText(file.url)}>
                        <Copy />
                      </IconAction>
                      <ShareMenu
                        file={file}
                        onSendWithCore={setSharing}
                        trigger={(props) => (
                          <button
                            {...props}
                            aria-label="Share"
                            title="Share"
                            className="flex size-8 cursor-pointer items-center justify-center rounded-item text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring [&>svg]:size-4"
                          >
                            <Share2 />
                          </button>
                        )}
                      />
                      {can("storage-files replace") && (
                        <IconAction
                          label="Replace file"
                          onClick={() => {
                            setTarget(file);
                            replacer.current?.click();
                          }}
                        >
                          <Upload />
                        </IconAction>
                      )}
                    </RowActions>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Box>
      <FilePreview file={preview} onClose={() => setPreview(null)} onShare={setSharing} />
      <ShareFile file={sharing} onClose={() => setSharing(null)} />
      <FormSheet
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload files"
        description={folder ? `To /${folder}` : "To the root folder"}
        submitLabel={queue.length > 1 ? `Upload ${queue.length} files` : "Upload file"}
        pending={uploading}
        disabled={queue.length === 0}
        onSubmit={upload}
      >
        <Dropzone files={queue} onChange={setQueue} multiple maxSizeKb={16384} disabled={uploading} error={rejected} onReject={setRejected} />
      </FormSheet>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        Manage folders in <Link to="/storage/folders" className="text-primary hover:underline">Folders</Link>.
      </p>
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete file?"
        description={`“${deleting?.name}” will be removed permanently.`}
        confirmLabel="Delete"
        danger
        pending={removing}
        onConfirm={remove}
      />
    </>
  );
}

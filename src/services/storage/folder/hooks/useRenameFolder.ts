import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";
import type { Folder, FolderPayload } from "../interfaces/folder.type";

/** Mengganti nama folder sekaligus memindahkan isinya */
export default function useRenameFolder() {
  const { send, pending } = useMutation();
  const renameFolder = (from: string, payload: FolderPayload) => send<Folder>("put", `/cloudflare-storage/folders/${encodeURI(from)}`, payload, keyMatch("/cloudflare-storage"));

  return { renameFolder, pending };
}

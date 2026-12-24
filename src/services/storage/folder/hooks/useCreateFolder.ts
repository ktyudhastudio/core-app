import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";
import type { Folder, FolderPayload } from "../interfaces/folder.type";

export default function useCreateFolder() {
  const { send, pending } = useMutation();
  const createFolder = (payload: FolderPayload) => send<Folder>("post", "/cloudflare-storage/folders", payload, keyMatch("/cloudflare-storage"));

  return { createFolder, pending };
}

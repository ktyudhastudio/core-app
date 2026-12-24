import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";
import type { StoredFile } from "../interfaces/file.type";

export default function useUploadFile() {
  const { send, pending } = useMutation();

  const uploadFile = (file: File, folder: string) => {
    const body = new FormData();
    body.append("file", file);
    body.append("folder", folder);

    return send<StoredFile>("post", "/cloudflare-storage/files", body, keyMatch("/cloudflare-storage"));
  };

  return { uploadFile, pending };
}

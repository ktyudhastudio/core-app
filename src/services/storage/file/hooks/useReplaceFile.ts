import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";
import type { StoredFile } from "../interfaces/file.type";

/** Mengganti isi file yang sudah ada dengan nama yang sama */
export default function useReplaceFile() {
  const { send, pending } = useMutation();

  const replaceFile = (name: string, folder: string, file: File) => {
    const body = new FormData();
    body.append("file", file);

    return send<StoredFile>("put", `/cloudflare-storage/files/${encodeURIComponent(name)}?folder=${encodeURIComponent(folder)}`, body, keyMatch("/cloudflare-storage"));
  };

  return { replaceFile, pending };
}

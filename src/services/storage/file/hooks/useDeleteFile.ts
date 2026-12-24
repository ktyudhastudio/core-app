import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";


export default function useDeleteFile() {
  const { send, pending } = useMutation();
  const deleteFile = (name: string, folder: string) =>
    send("delete", `/cloudflare-storage/files/${encodeURIComponent(name)}?folder=${encodeURIComponent(folder)}`, undefined, keyMatch("/cloudflare-storage"));

  return { deleteFile, pending };
}

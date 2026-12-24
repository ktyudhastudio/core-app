import { keyMatch } from "@lib/swr/useApi";
import useMutation from "@lib/swr/useMutation";


export default function useDeleteFolder() {
  const { send, pending } = useMutation();
  const deleteFolder = (name: string) => send("delete", `/cloudflare-storage/folders/${encodeURI(name)}`, undefined, keyMatch("/cloudflare-storage"));

  return { deleteFolder, pending };
}

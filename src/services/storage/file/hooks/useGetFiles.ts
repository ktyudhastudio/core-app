import useApi from "@lib/swr/useApi";
import type { StoredFile } from "../interfaces/file.type";

/** `folder` kosong = akar; `recursive` menyertakan subfolder */
export default function useGetFiles(folder: string, recursive: boolean) {
  return useApi<StoredFile[]>("/cloudflare-storage/files", { folder, recursive: recursive || undefined });
}

import useApi from "@lib/swr/useApi";

/** Nama folder langsung di dalam `parent` (kosong = akar) */
export default function useGetFolders(parent: string) {
  return useApi<string[]>("/cloudflare-storage/folders", { folder: parent });
}

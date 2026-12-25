import { useState } from "react";
import axios from "axios";
import axiosInstance from "@lib/axios-instance";
import { getRequestError } from "@helpers/request-error";
import { keyMatch } from "@lib/swr/useApi";
import useRevalidateMutation from "@lib/swr/useRevalidateMutation";
import type { ActionResult, Envelope } from "@lib/swr/types";
import type { StoredFile } from "../interfaces/file.type";

interface SignedUpload {
  name: string;
  url: string;
  method: string;
  headers: Record<string, string>;
}

/**
 * Unggah file langsung ke bucket lewat presigned URL dari BE, jadi file tidak lewat server aplikasi.
 * `name` kosong = file baru dengan nama acak; diisi = menimpa file itu.
 */
export default function useDirectUpload() {
  const revalidate = useRevalidateMutation();
  const [pending, setPending] = useState(false);

  const upload = async (file: File, folder: string, name?: string): Promise<ActionResult<StoredFile>> => {
    setPending(true);
    try {
      const api = axiosInstance({ withToken: true });
      const extension = file.name.includes(".") ? file.name.split(".").pop()!.toLowerCase() : "";

      const { data: signed } = await api.post<Envelope<SignedUpload>>("/cloudflare-storage/uploads", { folder, name, extension });
      const { url, method, headers, name: storedName } = signed.data;

      // Tanpa token aplikasi: bucket menolak header Authorization yang tidak ikut ditandatangani.
      await axios.request({ url, method, headers, data: file });

      const { data: stored } = await api.get<Envelope<StoredFile>>(`/cloudflare-storage/files/${encodeURIComponent(storedName)}`, { params: { folder } });
      await revalidate(keyMatch("/cloudflare-storage"));

      return { data: stored.data, error: null, fields: {} };
    } catch (err) {
      return { data: null, error: getRequestError(err), fields: {} };
    } finally {
      setPending(false);
    }
  };

  return { upload, pending };
}

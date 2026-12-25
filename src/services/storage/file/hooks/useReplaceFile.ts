import useDirectUpload from "./useDirectUpload";

/** Mengganti isi file yang sudah ada dengan nama yang sama */
export default function useReplaceFile() {
  const { upload, pending } = useDirectUpload();

  const replaceFile = (name: string, folder: string, file: File) => upload(file, folder, name);

  return { replaceFile, pending };
}

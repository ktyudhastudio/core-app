import useDirectUpload from "./useDirectUpload";

export default function useUploadFile() {
  const { upload, pending } = useDirectUpload();

  const uploadFile = (file: File, folder: string) => upload(file, folder);

  return { uploadFile, pending };
}

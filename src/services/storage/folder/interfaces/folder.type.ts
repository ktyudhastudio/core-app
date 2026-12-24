import type { StoredFile } from "../../file/interfaces/file.type";

export interface Folder {
  name: string;
  folders: string[];
  files: StoredFile[];
}

export interface FolderPayload {
  name: string;
}

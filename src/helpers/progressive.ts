const VERBS: Record<string, string> = {
  Create: "Creating",
  Save: "Saving",
  Send: "Sending",
  Upload: "Uploading",
  Rename: "Renaming",
  Delete: "Deleting",
  Revoke: "Revoking",
  Replace: "Replacing",
};

/** Label tombol saat diproses, mengikuti aksinya: "Create user" → "Creating..." */
export const progressive = (label: string) => {
  const verb = VERBS[label.split(" ")[0]];

  return verb ? `${verb}...` : "Please wait...";
};

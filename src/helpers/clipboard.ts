import { toaster } from "@components/ui/Toaster";

/** Salin teks ke clipboard lalu beri tahu pengguna */
export async function copyText(text: string, label = "Link") {
  try {
    await navigator.clipboard.writeText(text);
    toaster.success({ title: `${label} copied` });
  } catch {
    toaster.error({ title: "Couldn't copy", description: "Your browser blocked clipboard access." });
  }
}

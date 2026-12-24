import { useEffect } from "react";
import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import PageMeta from "@components/common/PageMeta";
import { buttonClass } from "@components/ui/Button";

/** eager (bukan lazy) agar tetap tampil walau chunk lain gagal dimuat */
import NotFoundPage from "@pages/global/OtherPage/NotFoundPage";

const RELOAD_KEY = "chunk-reload-at";

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error ?? ""));
const isChunkLoadError = (error: unknown) => /dynamically imported module|Importing a module script failed/i.test(messageOf(error));

export default function RouteError() {
  const error = useRouteError();
  const chunkError = isChunkLoadError(error);

  useEffect(() => {
    if (!chunkError) return;

    /** chunk lama hilang setelah deploy → reload sekali; jeda 10 detik mencegah loop */
    try {
      const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0);
      if (Date.now() - last < 10_000) return;
      sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    } catch {
      /* sessionStorage tidak tersedia, tetap reload */
    }
    window.location.reload();
  }, [chunkError]);

  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />;

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
      <PageMeta title="Something went wrong" />
      <p className="text-xs font-medium tracking-wider text-danger uppercase">{chunkError ? "Failed to load page" : "Error"}</p>
      <h1 className="text-2xl font-medium text-foreground">Something went wrong</h1>
      <p className="max-w-lg text-sm break-words text-muted-foreground">{isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : messageOf(error)}</p>
      <button type="button" className={buttonClass({ size: "md" })} onClick={() => window.location.reload()}>
        Reload
      </button>
    </div>
  );
}

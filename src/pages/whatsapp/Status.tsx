import { MessageCircle, RefreshCw } from "lucide-react";
import PageMeta from "@components/common/PageMeta";
import Badge from "@components/ui/Badge";
import Box, { BOX_PANEL, PANEL } from "@components/ui/Box";
import Button from "@components/ui/Button";
import { cn } from "@helpers/cn";
import useGetWhatsappStatus from "@services/whatsapp/status/hooks/useGetWhatsappStatus";

export default function StatusPage() {
  const { data, loading, error, reload } = useGetWhatsappStatus();

  return (
    <>
      <PageMeta title="WhatsApp connection" />
      <Box className={cn("mx-auto flex max-w-2xl flex-col gap-2 p-2 pt-2", BOX_PANEL)}>
        <div className="flex min-h-8 items-center justify-between gap-3 px-3">
          <h1 className="font-medium text-foreground">WhatsApp connection</h1>
          <Button size="sm" look="outline" variant="ghost" disabled={loading} onClick={() => reload()}>
            <RefreshCw />
            Check again
          </Button>
        </div>
        <div className={cn("flex items-center gap-4 p-5", PANEL)}>
          <span className="flex size-12 items-center justify-center rounded-control border border-border bg-muted [&>svg]:size-6">
            <MessageCircle className={data?.connected ? "text-success" : "text-muted-foreground"} />
          </span>
          <div>
            {error ? (
              <p className="text-danger">{error}</p>
            ) : data ? (
              <>
                <Badge variant={data.connected ? "success" : "danger"} look="outline">
                  {data.connected ? "Connected" : "Disconnected"}
                </Badge>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {data.connected ? "Messages and codes can be delivered." : "Login codes and messages can't be delivered until the WhatsApp provider reconnects."}
                </p>
              </>
            ) : (
              <p className="text-muted-foreground">Checking...</p>
            )}
          </div>
        </div>
      </Box>
    </>
  );
}

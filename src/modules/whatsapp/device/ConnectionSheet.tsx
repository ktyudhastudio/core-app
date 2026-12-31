import { useEffect, useState, type FormEvent } from "react";
import { Link2, LogOut, MessageCircle, RefreshCw, Smartphone } from "lucide-react";
import CopyText from "@components/common/CopyText";
import StateView from "@components/common/StateView";
import Badge from "@components/ui/Badge";
import { PANEL } from "@components/ui/Box";
import Button from "@components/ui/Button";
import ConfirmDialog from "@components/ui/ConfirmDialog";
import Field from "@components/ui/Field";
import Input from "@components/ui/Input";
import Sheet from "@components/ui/Sheet";
import Skeleton from "@components/ui/Skeleton";
import { toaster } from "@components/ui/Toaster";
import { cn } from "@helpers/cn";
import { formatNational, isValidWhatsapp, nationalDigits, normalizeWhatsapp, displayJid } from "@helpers/whatsapp";
import useCan from "@hooks/useCan";
import useCountdown from "@hooks/useCountdown";
import useGetConnection from "@services/whatsapp/connection/hooks/useGetConnection";
import useLogout from "@services/whatsapp/connection/hooks/useLogout";
import useReconnect from "@services/whatsapp/connection/hooks/useReconnect";
import useRequestPairingCode from "@services/whatsapp/connection/hooks/useRequestPairingCode";
import type { Connection } from "@services/whatsapp/connection/interfaces/connection.type";
import type { Device } from "@services/whatsapp/device/interfaces/device.type";

const STATE_LABEL = { open: "Connected", connecting: "Connecting", close: "Disconnected" } as const;

function Countdown({ until }: { until: number }) {
  const seconds = useCountdown(until);

  return <span className="tabular-nums">{seconds > 0 ? `Refreshes in ${seconds}s` : "Refreshing..."}</span>;
}

function PairingForm({ deviceId, connection, manage, onDone }: { deviceId: string; connection: Connection; manage: boolean; onDone: () => void }) {
  const { requestPairingCode, pending } = useRequestPairingCode(deviceId);
  const [digits, setDigits] = useState("");
  const [error, setError] = useState<string>();
  const [code, setCode] = useState<string | null>(null);
  const shown = code ?? connection.pairingCode;
  const normalized = normalizeWhatsapp(digits);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const result = await requestPairingCode(normalized);
    if (result.error || !result.data) return setError(result.fields.phone ?? result.error ?? "Couldn't request a code.");
    setError(undefined);
    setCode(result.data.pairingCode ?? result.data.code ?? null);
    onDone();
  };

  return (
    <div className="flex flex-col gap-4">
      <h2 className="flex items-center gap-2 font-medium text-foreground">
        <Smartphone className="size-4" />
        Link with phone number
      </h2>
      {shown ? (
        <div className="flex flex-col gap-2">
          <CopyText value={shown} label="Pairing code" className="text-3xl font-semibold tracking-[0.3em] text-foreground">
            {shown}
          </CopyText>
          <p className="text-sm text-muted-foreground">On the phone: WhatsApp, Linked devices, Link with phone number instead, then enter this code.</p>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Get an 8-character code to enter on the phone instead of scanning.</p>
      )}
      {manage && (
        <form onSubmit={submit} noValidate className="flex flex-col gap-3">
          <Field label="Phone number" htmlFor="pair-phone" error={error}>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-sm text-muted-foreground">+62</span>
              <Input id="pair-phone" type="tel" inputMode="tel" autoComplete="off" placeholder="812 3456 7890" className="ps-12" value={formatNational(digits)} onChange={(e) => setDigits(nationalDigits(e.target.value))} />
            </div>
          </Field>
          <Button type="submit" className="self-start" disabled={pending || !isValidWhatsapp(normalized)}>
            <Link2 />
            {pending ? "Please wait..." : shown ? "Get a new code" : "Get pairing code"}
          </Button>
        </form>
      )}
    </div>
  );
}

/** QR, pairing code, dan status sambungan satu nomor */
function ConnectionBody({ deviceId, onChanged }: { deviceId: string; onChanged: () => void }) {
  const can = useCan();
  const manage = can("whatsapp-connection manage");
  const { data, legacy, error, reload } = useGetConnection(deviceId);
  const { logout, pending: loggingOut } = useLogout(deviceId);
  const { reconnect, pending: reconnecting } = useReconnect(deviceId);
  const [confirm, setConfirm] = useState(false);
  const expiry = data?.qrExpiresAt ? new Date(data.qrExpiresAt).getTime() : 0;

  const run = async (action: typeof logout, title: string, success: string) => {
    const result = await action();
    if (result.error) toaster.error({ title, description: result.error });
    else toaster.success({ title: success });
    setConfirm(false);
    void reload();
  };

  const connected = !!data?.connected;

  /** daftar nomor ikut diperbarui begitu tersambung atau terputus */
  useEffect(() => {
    if (data) onChanged();
  }, [data?.connected]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex flex-col gap-3">
      {manage && !legacy && (
        <div className="flex justify-end gap-2">
          <Button size="sm" look="outline" variant="ghost" disabled={reconnecting} onClick={() => run(reconnect, "Couldn't reconnect", "Reconnecting")}>
            <RefreshCw />
            {reconnecting ? "Please wait..." : "Reconnect"}
          </Button>
          {connected && (
            <Button size="sm" variant="danger" look="outline" onClick={() => setConfirm(true)}>
              <LogOut />
              Disconnect
            </Button>
          )}
        </div>
      )}
        {error && !data ? (
          <div className={PANEL}>
            <StateView kind="error" title="Couldn't check the connection" text={error} />
          </div>
        ) : !data ? (
          <div className={cn("flex flex-col gap-3 p-5", PANEL)}>
            <Skeleton className="h-12 w-2/3" />
            <Skeleton className="h-48 w-48" />
          </div>
        ) : (
          <>
            <div className={cn("flex items-center gap-4 p-5", PANEL)}>
              <span className="flex size-12 items-center justify-center rounded-control border border-border bg-muted [&>svg]:size-6">
                <MessageCircle className={connected ? "text-success" : "text-muted-foreground"} />
              </span>
              <div className="min-w-0">
                <Badge variant={connected ? "success" : data.state === "connecting" ? "warning" : "danger"} look="outline">
                  {STATE_LABEL[data.state]}
                </Badge>
                {connected && data.me ? (
                  <p className="mt-1.5 truncate text-sm text-foreground">
                    {data.me.name ? `${data.me.name} · ` : ""}
                    <CopyText value={data.me.jid.replace(/[:@].*/, "")} label="Number">
                      {displayJid(data.me.jid.replace(/:\d+@/, "@"))}
                    </CopyText>
                  </p>
                ) : (
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {connected ? "Messages and codes can be delivered." : "Link a phone to deliver login codes and messages."}
                    {data.lastDisconnect?.at && ` Last disconnect: ${new Date(data.lastDisconnect.at).toLocaleString("en-GB")}${data.lastDisconnect.reason ? ` (${data.lastDisconnect.reason})` : ""}.`}
                  </p>
                )}
              </div>
            </div>
            {!connected && !legacy && (
              <div className={cn("flex flex-col gap-6 p-5", PANEL)}>
                <div className="flex flex-col items-center gap-3 text-center">
                  <h2 className="font-medium text-foreground">Scan the QR code</h2>
                  {data.qrImage ? (
                    <>
                      <img src={data.qrImage} alt="WhatsApp QR code" className="size-56 rounded-control border border-border bg-white p-2" />
                      <p className="text-xs text-muted-foreground">{expiry ? <Countdown until={expiry} /> : "The code refreshes automatically."}</p>
                    </>
                  ) : (
                    <div className="flex size-56 items-center justify-center rounded-control border border-dashed border-border text-center text-sm text-muted-foreground">
                      {data.state === "connecting" ? "Waiting for a QR code..." : "No QR code yet. Press Reconnect."}
                    </div>
                  )}
                  <p className="text-sm text-muted-foreground">On the phone: WhatsApp, Linked devices, Link a device.</p>
                </div>
                <PairingForm deviceId={deviceId} connection={data} manage={manage} onDone={() => void reload()} />
              </div>
            )}
          </>
        )}
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Disconnect WhatsApp?"
        description="The linked session is removed. Login codes and messages stop until you link a phone again."
        confirmLabel="Disconnect"
        danger
        pending={loggingOut}
        onConfirm={() => run(logout, "Couldn't disconnect", "Disconnected")}
      />
    </div>
  );
}

/** Panel samping koneksi; `device` null = tertutup */
export default function ConnectionSheet({ device, onClose, onChanged }: { device: Device | null; onClose: () => void; onChanged: () => void }) {
  return (
    <Sheet title={device?.name ?? "Connection"} description="Link this number to WhatsApp." open={!!device} onOpenChange={(next) => !next && onClose()} className="max-w-md">
      {device && <ConnectionBody key={device.id} deviceId={device.id} onChanged={onChanged} />}
    </Sheet>
  );
}

import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import NativeSelect from "@components/ui/NativeSelect";
import useCan from "@hooks/useCan";
import useGetDevices from "@services/whatsapp/device/hooks/useGetDevices";
import useGlobalStore from "@store/useStore";

/** Pembungkus halaman WhatsApp: pemilih nomor; halaman selain kirim pesan dimuat ulang saat nomor diganti. */
export default function DeviceScope() {
  const can = useCan();
  const allowed = can("whatsapp-devices read");
  const { data } = useGetDevices({ page_limit: 100 }, allowed);
  const deviceId = useGlobalStore((state) => state.deviceId);
  const setDeviceId = useGlobalStore((state) => state.setDeviceId);
  const { pathname } = useLocation();
  const managing = pathname === "/whatsapp/devices";
  /** ketikan di halaman kirim dipertahankan saat nomor pengirim diganti */
  const composing = pathname === "/whatsapp/compose";

  useEffect(() => {
    if (!allowed) return setDeviceId("");
    if (!data || data.some((device) => device.id === deviceId)) return;
    setDeviceId(data.find((device) => device.is_default)?.id ?? "");
  }, [allowed, data, deviceId, setDeviceId]);

  return (
    <>
      {!managing && allowed && !!data?.length && (
        <div className="mx-auto mb-3 flex w-full max-w-xs items-center gap-2">
          <label htmlFor="wa-device" className="shrink-0 text-sm text-muted-foreground">
            Number
          </label>
          <NativeSelect id="wa-device" value={deviceId} onChange={(e) => setDeviceId(e.target.value)}>
            {data.map((device) => (
              <option key={device.id} value={device.id}>
                {device.name}
                {device.is_default ? " (default)" : ""}
              </option>
            ))}
          </NativeSelect>
        </div>
      )}
      <Outlet key={composing ? "compose" : deviceId} />
    </>
  );
}

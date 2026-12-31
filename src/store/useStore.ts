import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import createAuthSlice, { type AuthState } from "./slices/auth.slice";
import createDeviceSlice, { type DeviceState } from "./slices/device.slice";

type StoreState = AuthState & DeviceState;

const useGlobalStore = create<StoreState>()(
  persist(
    (...args) => ({
      ...createAuthSlice(...args),
      ...createDeviceSlice(...args),
    }),
    {
      name: "core-session",
      storage: createJSONStorage(() => sessionStorage),
      /** alur OTP dan device terpilih dipertahankan saat halaman dimuat ulang */
      partialize: (state) => ({ whatsapp: state.whatsapp, otpSentAt: state.otpSentAt, deviceId: state.deviceId }),
    },
  ),
);

export default useGlobalStore;

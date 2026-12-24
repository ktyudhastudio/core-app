import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import createAuthSlice, { type AuthState } from "./slices/auth.slice";

type StoreState = AuthState;

const useGlobalStore = create<StoreState>()(
  persist(
    (...args) => ({
      ...createAuthSlice(...args),
    }),
    {
      name: "core-session",
      storage: createJSONStorage(() => sessionStorage),
      /** hanya alur OTP yang dipertahankan saat halaman dimuat ulang */
      partialize: (state) => ({ whatsapp: state.whatsapp, otpSentAt: state.otpSentAt }),
    },
  ),
);

export default useGlobalStore;

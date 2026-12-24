import type { StateCreator } from "zustand";
import type { User } from "@services/auth/interfaces/auth.type";

export interface AuthState {
  /** nomor ternormalisasi (62…) yang sedang masuk; bertahan selama tab terbuka */
  whatsapp: string;
  setWhatsapp: (whatsapp: string) => void;

  /** waktu (ms) kode terakhir dikirim, dasar hitung mundur kirim ulang */
  otpSentAt: number;
  setOtpSentAt: (at: number) => void;

  me?: User;
  setMe: (user?: User) => void;
}

const createAuthSlice: StateCreator<AuthState> = (set) => ({
  whatsapp: "",
  otpSentAt: 0,
  me: undefined,

  setWhatsapp: (whatsapp) => set({ whatsapp }),
  setOtpSentAt: (otpSentAt) => set({ otpSentAt }),
  setMe: (me) => set({ me }),
});

export default createAuthSlice;

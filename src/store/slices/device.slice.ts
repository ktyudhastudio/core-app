import type { StateCreator } from "zustand";

export interface DeviceState {
  /** device WhatsApp yang sedang dipakai; kosong = device default */
  deviceId: string;
  setDeviceId: (deviceId: string) => void;
}

const createDeviceSlice: StateCreator<DeviceState> = (set) => ({
  deviceId: "",
  setDeviceId: (deviceId) => set({ deviceId }),
});

export default createDeviceSlice;

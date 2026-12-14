import { create } from "zustand";

export type CoordinateProvider = {
  focus: boolean;
  decimals: boolean;
  utm: boolean;
  degrees: boolean;
  inline: boolean;
  actions: {
    setUTM: (type: boolean) => void;
    setDecimals: (type: boolean) => void;
    setDegrees: (type: boolean) => void;
    setInline: (type: boolean) => void;
    setFocus: (type: boolean) => void;
  };
};

const items = {
  focus: false,
  inline: false,
  utm: false,
  degrees: false,
  decimals: false,
}

const useCoordinateStore = create<CoordinateProvider>((set) => ({
  ...items,
  inline: true,
  actions: {
    setUTM: (type: boolean) => set({ ...items, utm: type }),
    setDecimals: (type: boolean) => set({ ...items, decimals: type }),
    setDegrees: (type: boolean) => set({ ...items, degrees: type }),
    setInline: (type: boolean) => set({ ...items, inline: type }),
    setFocus: (type: boolean) => set({ focus: type }),
  },
}));

export const useCoordinateActions = () =>
  useCoordinateStore((state) => state.actions);
export const useDegrees = () => useCoordinateStore((state) => state.degrees);
export const useUtm = () => useCoordinateStore((state) => state.utm);
export const useDecimals = () => useCoordinateStore((state) => state.decimals);
export const useInline = () => useCoordinateStore((state) => state.inline);
export const useFocus = () => useCoordinateStore((state) => state.focus);
import { create } from "zustand";

export const useContextId = create<{
  contextId: string;
  setContextId: (contextId: string) => void;
}>((set) => ({
  contextId: "",
  setContextId: (contextId: string) => set({ contextId }),
}));

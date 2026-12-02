import { create } from "zustand";

export const useMapHook = create<{
    map: L.Map | null;
    setMap: (map: L.Map) => void;
    bounds: L.LatLngBounds | null;
    contextMenu: L.LeafletMouseEvent | null;
    history: {
        contextMenu: L.LeafletMouseEvent[];
        bounds: L.LatLngBounds[];
    };
}>((set) => ({
    map: null,
    bounds: null,
    contextMenu: null,
    history: {
        contextMenu: [],
        bounds: [],
    },
    setMap: (map) => set({ map }),
}));
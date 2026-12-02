"use client";

import { create } from "zustand";
import { IAppContext, IBaseMap, IMap } from "../contracts";
import { QueryClient } from "@tanstack/query-core";
import { DropResult } from "react-beautiful-dnd";
import { DndService } from "../service/Dnd";
import L from "leaflet";

export const client = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, refetchOnMount: false },
  },
});

export const DEFAULT_GROUP = {
  groupId: "DEFAULT_GROUP",
  title: "Default",
  layers: [],
  visibility: true,
  draggable: false,
};

const useMapStore = create<IAppContext>((set, get) => ({
  map: null,
  viewerForm: null,
  mapContext: {
    handable: true,
    base: [],
    groups: [DEFAULT_GROUP],
    bbox: L?.latLngBounds(
      L.latLng(-33.431441, -95.009766),
      L.latLng(0.747049, -11.381836),
    ),
  },
  polylineActive: false,
  drawActive: false,
  geomDrawActive: false,
  actions: {
    setMap: (map) => set({ map }),
    setViewerForm: (viewerForm) => set({ viewerForm }),
    setMapContext: (mapContext: IMap) => set({ mapContext }),
    setBaseMap: (baseMap: IBaseMap[]) =>
      set((state) => ({
        ...state,
        mapContext: { ...state.mapContext, base: baseMap },
      })),
    setPolylineActive: (polylineActive: boolean) =>
      set((state) => ({ ...state, polylineActive })),
    setDrawActive: (drawActive: boolean) =>
      set((state) => ({ ...state, drawActive })),
    setGeomDrawActive: (geomDrawActive: boolean) =>
      set((state) => ({ ...state, geomDrawActive })),
    setLayers: (layers: any) => {
      const groups = get().mapContext.groups;
      const defaultGroup = groups.find(
        (group) => group.groupId === "DEFAULT_GROUP",
      );
      if (defaultGroup) {
        defaultGroup.layers = layers;
      }
      set((state) => ({ mapContext: { ...state.mapContext, groups } }));
    },
    updateGroups: (payload: DropResult) => {
      if (!payload?.destination) return;

      const dndService = new DndService({
        groups: get().mapContext.groups,
      });

      const newGroups = dndService.onDragEnd(payload);

      set((state) => ({
        ...state,
        mapContext: {
          ...state.mapContext,
          groups: newGroups,
        },
      }));
    },
  },
}));

export const useMapContext = () => useMapStore((state) => state.mapContext);
export const useMap = () => useMapStore((state) => state.map);
export const useViewerForm = () => useMapStore((state) => state.viewerForm);
export const useMapContextActions = () => useMapStore((state) => state.actions);
export const useBaseMap = () => useMapStore((state) => state.mapContext.base);
export const usePolylineActive = () =>
  useMapStore((state) => state.polylineActive);
export const useDrawActive = () => useMapStore((state) => state.drawActive);
export const useGeomDrawActive = () =>
  useMapStore((state) => state.geomDrawActive);

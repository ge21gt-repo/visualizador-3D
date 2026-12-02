"use client";
import { create } from "zustand";

interface IFilterCatalogProvider {
  filterTopic: string[];
  filterKeyWord: string[];
  actions: {
    setTopic: (filter: string[]) => void;
    setKeyWord: (filter: string[]) => void;
  };
}
const useFilterCatalogStore = create<IFilterCatalogProvider>((set) => ({
  filterTopic: [],
  filterKeyWord: [],
  actions: {
    setTopic: (filter: string[]) => set({ filterTopic: filter }),
    setKeyWord: (filter: string[]) => set({ filterKeyWord: filter }),
  },
}));

export const useKeyWordFilter = () =>
  useFilterCatalogStore((state) => state.filterKeyWord);
export const useTopicFilter = () =>
  useFilterCatalogStore((state) => state.filterTopic);
export const useFilterActions = () =>
  useFilterCatalogStore((state) => state.actions);

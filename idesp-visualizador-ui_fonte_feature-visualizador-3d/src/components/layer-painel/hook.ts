import { UseFormReturn } from "react-hook-form";
import { create } from "zustand";
import { cswLayerType, folderType, makeLayer } from "../../service/mock/context-map";
import { LAYER_KEY } from '.';
import { ContextMapService } from "../../service/context-map";
import { makePanTo } from "./components/folder/folder-item";

function handleActive(
  newToggle: string,
  oldToggle?: string | boolean,
  to?: boolean
): string | boolean {
    if (newToggle === oldToggle && !to) {
    return false;
  }

  return newToggle;
}

export const usePainel = create<{
  isOpen: string | boolean;
  isSubOpen: string | boolean;
  toggle: (newToggle: string, to?: boolean) => void;
  toggleSub: (newToggle: string, to?: boolean) => void;
}>((set) => ({
  isOpen: false,
  isSubOpen: false,
  toggle: (newToggle: string, to?: boolean) => set((state) => ({
    isOpen: handleActive(newToggle, state.isOpen, to)
  })),
  toggleSub: (newToggle: string, to?: boolean) => set((state) => ({
    isSubOpen: handleActive(newToggle, state.isSubOpen, to)
  }))
}));

export type IndexSaveLayer = number;
export class PainelService {
  form: UseFormReturn;
  constructor({ form }: { form: UseFormReturn }) {
    this.form = form;
  }
  public emptyFolders() {
    return {
      title: "Default",
      open: true,
      folder: "Folder",
      layers: []
    };
  }
  private getFolders(): [] {
    return this.form.watch("folders") ?? [];
  }
  private getLayers(folderIndex: number): [] {
    return this.form.watch(`folders.${folderIndex}.layers`) ?? [];
  }
  public setLayer(
    folderIndex: number,
    layerIndex: number,
    layerService: Omit<cswLayerType, "id">
  ) {
    this.form.setValue(
      `folders.${folderIndex}.layers.${layerIndex}`,
      makeLayer(layerService)
    );
  }
  public rootFolderIndex(): IndexSaveLayer {
    const folders: folderType[] = this.getFolders();
    const indexFolder: number = 0;
    if (!folders.length) {
      this.form.setValue("folders." + indexFolder, this.emptyFolders());
      return indexFolder;
    }

    return indexFolder;
  }
  public getLayerById(id: string): cswLayerType | undefined {
    const layers = this.getFolders().map((f: any) => f.layers).flat();
    return layers.find((layer: any) => layer.service.id === id);
  }
  public addNewLayer(service: any) {
    const folderIndex = this.rootFolderIndex();
    const layerIndex = this.getLayers(folderIndex).length;
    this.setLayer(folderIndex, layerIndex, service);
  }
  public addNewLayerResetFolder(service: any, metadata: any) {
    const folderIndex = this.rootFolderIndex();
    this.form.setValue("folders." + folderIndex, this.emptyFolders());

    const layerIndex = this.getLayers(folderIndex).length;

    this.setLayer(folderIndex, layerIndex, service);
    localStorage.setItem(LAYER_KEY, JSON.stringify(service));

    ContextMapService.getService(service).then((layer) => {
      const [pan] = makePanTo(layer, "map", this.form) as any;
      pan?.onClick?.()
    })
      
  }
}
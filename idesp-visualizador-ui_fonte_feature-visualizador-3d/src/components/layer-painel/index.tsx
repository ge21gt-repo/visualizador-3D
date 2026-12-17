import { SlLayers } from "react-icons/sl";
import { usePainel } from "./hook";
import { cn } from "../../utils/cn";
import { AddBaseLayerModal } from "../ui/dialog/triggers/add-base-layer";
import { AddLayerModal } from "../ui/dialog/triggers/add-layer";
import { useCallback, useEffect } from "react";
import { useFormContext } from "react-hook-form";
import { makeLayer } from "../../service/mock/context-map";
import TabsComponents, { StylingBoard, TabsBoard } from "./components/tabs";
import { Slot } from "@radix-ui/react-slot";
import { useDefaultLayerFolder } from "../../service/annotations/index.service";
import { useKc } from "../../service/auth/useKc";
import { LARGURA_PAINEL } from "./largura";

export function ButtonPainel() {
  const { toggle, isOpen } = usePainel();

  const position = !isOpen ? "right-0" : "right-96";
  const sideContext = useFormContext().watch("sideBar");
  if (sideContext?.withoutLateral) return null;

  return (
    <div
      className={cn(
        "absolute top-5 flex h-14 w-14 cursor-pointer items-center justify-center rounded-s-lg bg-white p-2 transition-all",
        // position
        "left-[-56px]"
      )}
      style={{ zIndex: 999 }}
      onClick={() => toggle(TabsBoard.displayName)}
      role="button"
    >
      <span className="flex h-full w-full items-center justify-center rounded bg-slate-600 hover:bg-slate-700">
        <SlLayers className="text-white" />
      </span>
    </div>
  );
}

export const LAYER_KEY = "new-layer-to-painel-key";
const temp_layer = {
  getItem: (): any => JSON.parse(localStorage.getItem(LAYER_KEY) || "{}"),
  setItem: (value: string) => localStorage.setItem(LAYER_KEY, value),
  removeItem: () => localStorage.removeItem(LAYER_KEY)
};

function makeLayerByService({
  url,
  type,
  id,
  ...rest
}: {
  url: string;
  type: string;
  id?: string;
}) {
  const cswValid = url && type.toLowerCase() === "csw" && id;
  const ogcValid = url && type.toLowerCase() === "ows";
  const drawerValid = url && type.toLowerCase() === "drawer-ge-wfs";
  const threeDValid = url && type.toLowerCase() === "3d" && id;

  const isValid = cswValid || ogcValid || drawerValid || threeDValid;
  if (!isValid) {
    return;
  }
  return makeLayer({ url, type: type.toLowerCase(), id, ...rest });
}

export function LayerPainel() {
  useDefaultLayerFolder();
  const { isKeycloakInitialized } = useKc();
  const { isOpen, isSubOpen } = usePainel();
  const form = useFormContext();
  const save = useCallback(() => {
    try {
      const item = temp_layer.getItem();
      if (!item || !isKeycloakInitialized) return; // break if not have item in session storage
      const newLayers = (
        item?.length ? item.map(makeLayerByService) : [makeLayerByService(item)]
      ).filter(Boolean);

      if (!newLayers.length) return;
      const defaultFolder = "folders.0.layers";

      const layers = form.getValues(defaultFolder) ?? [];
      const noExistentsLayers = newLayers.filter(
        (l) =>
          !layers
            .map((l) => `${l.service.url}-${l.service.layerName}`)
            .includes(`${l.service.url}-${l.service.layerName}`)
      );
      if (!noExistentsLayers.length) return;
      form.setValue(defaultFolder, [...noExistentsLayers, ...layers]);
      setTimeout(() => temp_layer.removeItem(), 3000);
    } catch (e) {
      /* */
    }
  }, [form, isKeycloakInitialized]);

  useEffect(() => {
    save();
  }, [isKeycloakInitialized, save]);

  const TabComponent =
    TabsComponents.find((tab) => isOpen.toString().includes(tab.displayName)) ??
    Slot;

  const SubTabComponent =
    TabsComponents.find((tab) =>
      isSubOpen.toString().includes(tab.displayName)
    ) ?? Slot;

  return (
    <>
      <AddBaseLayerModal />
      <AddLayerModal />
      <div className="flex relative z-40 pb-4">
        <ButtonPainel />
        {(isOpen || isSubOpen) && (
          <div
            className="absolute left-[-8px] h-full w-2 rounded-s-lg bg-white"
            style={{ zIndex: 9998 }}
          />
        )}
        <div
          className="flex h-full flex-col bg-white"
          style={{ width: isSubOpen ? LARGURA_PAINEL : 0 }}
        >
          <SubTabComponent />
        </div>
        <div
          className="flex h-full flex-col bg-white"
          style={{ width: isOpen ? LARGURA_PAINEL : 0 }}
        >
          <TabComponent />
        </div>
      </div>
    </>
  );
}

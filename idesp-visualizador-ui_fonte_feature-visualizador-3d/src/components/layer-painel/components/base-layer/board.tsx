import { useCallback, useId, useRef, useState } from "react";
import { PiPlus } from "react-icons/pi";
import { useAddBaseLayerModal } from "../../../ui/dialog/triggers/add-base-layer";
import { baseType, findBaseName } from "../../../../service/mock/context-map";
import { useFormContext } from "react-hook-form";
import { cn } from "../../../../utils/cn";
import { TabsBoard } from "../tabs";

import emptyLayerPng from "./empty-base-layer.png";
import { Tooltip } from "antd";
import { PencilIcon } from "lucide-react";

// 09/12 (Renato): a aba "Base 3D" (cards MDT, MDS, sombreados e nuvem) saiu. A escolha
// do relevo agora é o menu "Parâmetros de Relevo" (parametros-relevo.tsx), entre as
// pastas e este quadro. As miniaturas relevo-*.png continuam nesta pasta, sem uso.
const preview = {
  z: 9,
  x: 189,
  y: 290,
  s: "a"
};

function getTileUrl({
  url,
  type,
  ...rest
}: { url: string; type: string } & Record<string, any>) {
  if (type === "wmts") {
    return (
      url +
      "&zIndex=2&width=864&height=679&bbox=-5977985.1850656215%2C-2974278.7741267974%2C-4921319.706051345%2C-2143866.8988366434&styles="
    );
  }

  return url.replace(/\{(\w+)\}/g, (_, key) => {
    return rest[key];
  });
}

export type BaseLayerProps = baseType;

export function BaseLayer({
  url,
  type,
  active,
  index
}: BaseLayerProps & { index?: number }) {
  const form = useFormContext();

  const activeLayer = useCallback(() => {
    const base = form
      .getValues("bases")
      .map((b: any, i: any) => ({ ...b, active: index == i }));
    form.setValue("bases", base);
  }, [form, index]);

  return (
    <img
      src={url && getTileUrl({ url, type, ...preview })}
      alt={url}
      onClick={activeLayer}
      onError={(e) => {
        e.currentTarget.src = emptyLayerPng;
      }}
      className={cn(
        "rounded-lg cursor-pointer hover:shadow-lg transition-all duration-200 min-w-[130px]",
        active ? "border-2 border-Primary-600" : ""
      )}
    />
  );
}

export function AddBaseLayer() {
  const { toggle } = useAddBaseLayerModal();
  return (
    <div
      className="cursor-pointer group h-[130px] min-w-[130px] flex items-center justify-center rounded-md border-2 border-dashed hover:border-Primary-100"
      role="button"
      onClick={() => toggle(TabsBoard.displayName)}
    >
      <div className="bg-[Primary-50] w-10 h-10 rounded-full flex items-center justify-center group-hover:bg-Primary-100 transition-all duration-200">
        <PiPlus className="text-Primary-600 group-hover:text-Primary-700" />
      </div>
    </div>
  );
}

export function BaseLayerBoard() {
  const form = useFormContext();

  const bases = form.watch("bases");

  const [isWheel, setIsWheel] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [left, setLeft] = useState(ref?.current?.scrollLeft || 0);

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.shiftKey && isWheel) setIsWheel(false);
    else if (!e.shiftKey && !isWheel) {
      setIsWheel(true);
      setTimeout(() => setIsWheel(false), 2000);
    }
  };

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (left !== e.currentTarget.scrollLeft) {
      setLeft(e.currentTarget.scrollLeft);
    }
  };

  const id = useId();

  function LayerNameLabel({ base }) {
    const baseName = base?.baseName ?? findBaseName(base.url)?.baseName;

    if ([undefined, null].includes(baseName)) return null;

    return (
      <Tooltip title={baseName} placement="top">
        <p className="absolute top-2 left-2 bg-slate-200 p-1 rounded-md max-w-28 overflow-hidden text-nowrap">
          {baseName}
        </p>
      </Tooltip>
    );
  }

  const { toggle } = useAddBaseLayerModal();

  return (
    <div className="w-full h-[30%] border-t mt-2 pt-2">
      <p className="ps-2">Mapa Base</p>
      <div
        ref={ref}
        className="w-full h-full flex gap-2 overflow-auto overflow-y-scroll relative"
        onWheel={onWheel}
        onScroll={onScroll}
      >
        <AddBaseLayer />
        {bases?.map((base: any, index: any) => (
          <div className="relative group w-[130px] h-fit" key={id + base.url + "card"} >
            <LayerNameLabel base={base} />
            <BaseLayer key={id + base.url} {...base} index={index} />
            <PencilIcon className="absolute bottom-2 right-2 text-Primary-50 hover:text-Primary-100 cursor-pointer hidden group-hover:block bg-slate-600 p-2 rounded-md text-lg" onClick={() => toggle(index)} />
          </div>
        ))}
        {isWheel && (
          <div
            className="w-full h-full bg-black text-Secondary-50 bg-opacity-50 flex items-center justify-center absolute top-0 left-0"
            style={{
              left: left + "px"
            }}
          >
            Utilize (shift + scroll do mouse) para rolar
          </div>
        )}
      </div>
    </div>
  );
}

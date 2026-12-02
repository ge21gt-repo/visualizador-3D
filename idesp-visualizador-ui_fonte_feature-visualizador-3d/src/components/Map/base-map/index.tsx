import { useEffect, useId } from "react";
import { useFormContext } from "react-hook-form";
import { TileLayer, WMSTileLayer, useMap } from "react-leaflet";
import { baseType } from "../../../service/mock/context-map";
import { obterParametrosDeURL } from "../../../utils/obj";

export function BaseMap() {
  const form = useFormContext();
  const bases = form.watch("bases") || [];
  const [baseMap]: baseType[] = bases.filter((b: any) => b.active);

  const leaflet = useMap();
const idReact = useId()
  useEffect(() => {
    leaflet.createPane("image");
    const pane = leaflet?.getPane("image");
    if (pane) pane.style.zIndex = "-2";
  }, [leaflet]);

  if (!baseMap)
    return (
      <TileLayer
        id="baseMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxNativeZoom={22}
        maxZoom={25}
        zIndex={-1}
      />
    );

  if (baseMap.type == "wmts") {
    const [baseUrl] = baseMap.url.split("?");
    const params = obterParametrosDeURL(baseMap.url);

    const props = {
      url: baseUrl,
      maxNativeZoom: 22,
      maxZoom: 25,
      ...params
    };

    return <WMSTileLayer {...props} zIndex={-1}/>;
  }

  return (
    <TileLayer
      zIndex={-1}
      id="baseMap"
      url={baseMap.url}
      key={idReact + baseMap.url}
      maxNativeZoom={22}
      maxZoom={25}
    />
  );
}

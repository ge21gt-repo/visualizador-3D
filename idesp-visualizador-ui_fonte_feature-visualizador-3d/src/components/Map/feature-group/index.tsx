import { get, useFormContext } from "react-hook-form";
import { layerType, folderType } from "../../../service/mock/context-map";
import {
  getLayerName,
  getOwsGetMap,
  getTimeOfTimeline
} from "../../layer-painel/components/folder/item-properties";
import { obterParametrosDeURL } from "../../../utils/obj";
import { Render } from "../../../utils/render-components";
import { useLayer } from "../../layer-painel/components/folder/hook";
import { usePainelDataGrid } from "../../data-grid/hook/usePainelDataGrid";
import { useMapType } from "../leaflet";
import { camadaSoNo3D } from "../../../utils/camada-so-no-3d";

function getVisibleLayers(layer: layerType) {
  return layer.options.visible;
}

function getLayers(folders: folderType[]) {
  return [...(folders || [])]
    .reverse()
    .map((f) => [...(f?.layers || [])].reverse().filter(getVisibleLayers))
    .flat();
}

function generateKey(text?: string) {
  if (!text) return;
  const encoder = new TextEncoder();
  const data = encoder.encode(text);

  // Usa um algoritmo de hash, como SHA-256
  return crypto.subtle.digest("SHA-256", data).then((hashBuffer) => {
    // Converte o buffer em um array de bytes
    const hashArray = Array.from(new Uint8Array(hashBuffer));

    // Converte os bytes para uma string Base64 curta
    return btoa(String.fromCharCode(...hashArray))
      .replace(/\+/g, "-") // Substitui + por -
      .replace(/\//g, "_") // Substitui / por _
      .slice(0, 10); // Opcional: Limita a 10 caracteres
  });
}

function RenderLayer(layer: layerType & { zIndex: number }) {
  const { filters } = usePainelDataGrid();
  const { isCesium } = useMapType();

  const form = useFormContext();

  const { data } = useLayer(layer.service);
  const url = getOwsGetMap({
    service: layer.service,
    record: data
  })!;
  if (!url) return;

  const params = obterParametrosDeURL(url!);
  // CQL só faz sentido em camadas servidas por WMS. As camadas de tema do SIMM
  // são desenhadas como GeoJSON e já aplicam os mesmos filtros client-side no
  // GeoJsonLayer — mandar CQL para elas só provocaria remonte à toa.
  const CQL_FILTER =
    layer.service?.type === "drawer-ge-wfs"
      ? ""
      : filters.getCqlFilter(layer.service);
  const sld_body = layer?.options?.sldBody;
  const styles = layer?.options?.styles;

  const timeline = form.watch("timeline");
  
  const layerTimeline = get(data, "Dimension")
    ? getTimeOfTimeline(timeline)
    : null;

  const props = {
    url: data?.getMap ?? url,
    layers: getLayerName(data) ?? params.layer,
    transparent: true,
    opacity: layer.options.opacity / 100,
    maxZoom: 25,
    maxNativeZoom: 25,
    zIndex: layer.zIndex,
    ...((layer?.options?.time ?? layerTimeline) && {
      time: layerTimeline ?? layer?.options?.time
    }),
    ...(sld_body && { sld_body }),
    ...(styles && { styles }),
    ...(CQL_FILTER && { CQL_FILTER }),
    ...params
  };

  // No globo, ordem e transparência mudam sem recriar a camada (ver wms.tsx). Com
  // elas na chave, ligar qualquer outra camada baixava a ortofoto inteira de novo.
  const area = data?.EX_GeographicBoundingBox;
  const { zIndex: _ordem, opacity: _transparencia, ...semOrdem } = props;
  const chave = isCesium ? { props: semOrdem, area } : { props };

  return (
    <Render
      {...{ layer, ...props }}
      {...(isCesium && { areaDaCamada: area })}
      component={layer.tileLayer}
      key={JSON.stringify(chave)}
    />
  );
}

export function CustomFeatureGroup() {
  const form = useFormContext();

  const { isCesium } = useMapType();

  // As camadas que só existem no 3D continuam "ligadas" ao voltar para o mapa 2D (para
  // reaparecer no globo), mas não são desenhadas nele.
  const layers = getLayers(form.watch("folders") || []).filter(
    (l) => isCesium || !camadaSoNo3D(l)
  );
  return (
    <>
      {layers.map((l: any, zIndex) => (
        <RenderLayer
          key={`${l.service?.id ?? l.service?.name}:${l.service?.layerName ?? ""}`}
          {...l}
          zIndex={zIndex}
        />
      ))}
    </>
  );
}

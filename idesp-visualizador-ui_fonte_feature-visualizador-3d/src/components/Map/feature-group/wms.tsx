import {
  WMSTileLayerProps,
  useMap
} from "react-leaflet";
import { PROXY_URL, isIdespUrl } from "../../../service/api";
import { useCesiumContext, useMapType } from "../leaflet";
import * as Cesium from "cesium";
import { useEffect, useMemo, useRef } from "react";
import { useKc } from "../../../service/auth/useKc";
import { AbortableWMSTileLayer } from "./AbortableWMSTileLayer";
import { posicionarCamada } from "./ordem-cesium";

type AreaDaCamada = {
  westBoundLongitude?: number | string;
  southBoundLatitude?: number | string;
  eastBoundLongitude?: number | string;
  northBoundLatitude?: number | string;
};

// Avaliar props.url (o destino real), nunca a URL ja embrulhada no proxy.
function urlPeloProxy(url: string, token?: string | null) {
  const bearer = token && isIdespUrl(url) ? `&Authorization=Bearer ${token}` : "";
  return `${PROXY_URL}${url}${bearer}`;
}

// Área da camada no GetCapabilities. Vazia, degenerada ou inválida: sem limite.
function retanguloDaCamada(area?: AreaDaCamada) {
  if (!area) return undefined;
  const oeste = Number(area.westBoundLongitude);
  const sul = Number(area.southBoundLatitude);
  const leste = Number(area.eastBoundLongitude);
  const norte = Number(area.northBoundLatitude);
  if (![oeste, sul, leste, norte].every(Number.isFinite)) return undefined;
  if (oeste >= leste || sul >= norte) return undefined;
  return Cesium.Rectangle.fromDegrees(oeste, sul, leste, norte);
}

// O nível mais detalhado em que a área ainda cabe em até 4 tiles, o limite que o
// Cesium recomenda para minimumLevel. Sem isso, com a câmera afastada ele pede
// imagens que cobrem o mundo inteiro, que o GeoServer leva muito tempo para montar
// (medido em homologação: mais de 35 s, atrasando também as imagens próximas).
function nivelMinimo(retangulo: Cesium.Rectangle) {
  const grade = new Cesium.GeographicTilingScheme();
  const noroeste = Cesium.Rectangle.northwest(retangulo);
  const sudeste = Cesium.Rectangle.southeast(retangulo);
  let nivel = 0;
  for (let n = 1; n <= 18; n++) {
    const a = grade.positionToTileXY(noroeste, n);
    const b = grade.positionToTileXY(sudeste, n);
    if ((b.x - a.x + 1) * (b.y - a.y + 1) > 4) break;
    nivel = n;
  }
  return nivel;
}

function WMSCesiumLayer({
  areaDaCamada,
  ...props
}: WMSTileLayerProps & { areaDaCamada?: AreaDaCamada }) {
  const context = useCesiumContext();
  const { getToken } = useKc();

  // Criado uma vez: a chave em feature-group/index.tsx remonta este componente
  // quando a URL ou os parâmetros mudam. Ordem e transparência mudam nos efeitos
  // abaixo, sem baixar as imagens de novo.
  const layer = useMemo(() => {
    // Só o que é parâmetro do WMS vai na URL. "layer" pode vir como texto da URL
    // da camada (o proxy guarda em cache por URL) ou como o objeto da camada.
    const {
      url,
      layers,
      layer: camada,
      opacity,
      maxZoom,
      maxNativeZoom,
      zIndex,
      ...parametros
    } = props as any;
    const retangulo = retanguloDaCamada(areaDaCamada);

    return new Cesium.WebMapServiceImageryProvider({
      layers: layers!,
      url: urlPeloProxy(url, getToken()),
      parameters: {
        format: "image/png",
        ...parametros,
        ...(typeof camada === "string" && { layer: camada })
      },
      ...(retangulo && {
        rectangle: retangulo,
        minimumLevel: nivelMinimo(retangulo)
      })
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const img = useRef<Cesium.ImageryLayer>();

  useEffect(() => {
    if (!context) return;
    if (img.current) {
      context?.imageryLayers.remove(img.current);
      img.current = undefined;
    }

    img.current = context?.imageryLayers.addImageryProvider(layer);

    return () => {
      if (img.current) {
        context?.imageryLayers.remove(img.current);
        img.current = undefined;
      }
    };
  }, [context, layer]);

  useEffect(() => {
    if (img.current) img.current.alpha = props.opacity ?? 1;
  }, [context, layer, props.opacity]);

  useEffect(() => {
    if (context && img.current)
      posicionarCamada(context, img.current, props.zIndex ?? 0);
  }, [context, layer, props.zIndex]);

  return null;
}

function LeafletAbortableWMS(props: WMSTileLayerProps & { url: string }) {
  const map = useMap()

  useEffect(() => {
    const { url, ...options } = props
    const layer = new (AbortableWMSTileLayer as any)(url, options)
    map.addLayer(layer)
    return () => {
      map.removeLayer(layer)
    }
  // Component is remounted via key when props change (see feature-group/index.tsx)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return null
}

export function WMSTileLayer(props: WMSTileLayerProps) {
  const type = useMapType();
  const { getToken } = useKc();

  if (type.isCesium) return <WMSCesiumLayer {...props} />;

  return <LeafletAbortableWMS {...props} url={urlPeloProxy(props.url, getToken())} />;
}

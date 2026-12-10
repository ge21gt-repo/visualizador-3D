import {
  TileLayer,
  WMSTileLayer as WMSTileLayerLeaflet,
  WMSTileLayerProps
} from "react-leaflet";
import { PROXY_URL } from "../../../service/api";
import { useCesiumContext, useMapType } from "../leaflet";
import * as Cesium from "cesium";
import { useEffect, useMemo, useRef } from "react";
import { ORDEM_MAPA_BASE, posicionarCamada } from "./ordem-cesium";

// O Cesium desenha as imagens na placa de vídeo (textura WebGL), e o navegador
// só permite isso para imagens que chegam com autorização CORS
// (Access-Control-Allow-Origin).
//
// As bases do Google usam https://www.google.cn/maps/vt?..., e o google.cn não
// entrega o tile: responde 302 para http://www.google.com/maps/vt?... — e esse
// redirecionamento vem SEM Access-Control-Allow-Origin. O navegador bloqueia
// todos os tiles e o globo fica só com a cor de fundo (azul). O destino final,
// www.google.com, responde 200 com CORS para as quatro camadas (y, s, m, p).
//
// O 2D não tem esse problema: passa pelo proxy e usa <img> comum, que não exige
// CORS. Por isso a troca é feita só aqui, no 3D, e não na URL da base — no IDESP
// real as bases vêm do contexto salvo no banco, e corrigir só a lista local
// (context-map.ts) não resolveria lá.
const GOOGLE_CN = /^(https?:)?\/\/(www\.)?google\.cn\//i;

function urlParaCesium(url: string) {
  return url ? url.replace(GOOGLE_CN, "https://www.google.com/") : url;
}

// Área e zooms com dado ([oeste, sul, leste, norte] em graus), quando a camada sabe
// (sombreado MDS/MDT, 10/12). Fora disso o Cesium nem pede a imagem.
type Alcance = {
  limites?: [number, number, number, number];
  zoomMin?: number;
  zoomMax?: number;
};

function TMSCesiumLayer(props: WMSTileLayerProps & { alcance?: Alcance }) {
  const context = useCesiumContext();
  const { limites, zoomMin, zoomMax } = props.alcance ?? {};
  const chaveLimites = limites?.join(",");
  // Só a URL (e o alcance) recria a camada: ao depender de todas as props, qualquer
  // atualização da tela baixava as imagens de novo.
  const layer = useMemo(
    () =>
      new Cesium.UrlTemplateImageryProvider({
        url: urlParaCesium(props.url),
        tilingScheme: new Cesium.WebMercatorTilingScheme(),
        ...(limites ? { rectangle: Cesium.Rectangle.fromDegrees(...limites) } : {}),
        ...(zoomMin !== undefined ? { minimumLevel: zoomMin } : {}),
        ...(zoomMax !== undefined ? { maximumLevel: zoomMax } : {})
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [props.url, chaveLimites, zoomMin, zoomMax]
  );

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

  // Sem zIndex é o mapa base, que fica embaixo de tudo.
  useEffect(() => {
    if (context && img.current)
      posicionarCamada(context, img.current, props.zIndex ?? ORDEM_MAPA_BASE);
  }, [context, layer, props.zIndex]);

  return null;
}

export function TMSTileLayer(props: WMSTileLayerProps) {
  const type = useMapType();

  if (type.isCesium) return <TMSCesiumLayer {...props} />;

  return <WMSTileLayerLeaflet {...props} url={PROXY_URL + props.url} />;
}

// Camada do painel (não base) feita de tiles z/x/y prontos — hoje, a ortofoto
// COG pelo TiTiler. A URL sai de layer.service.url, e não de props.url: o
// RenderLayer espalha nas props os parâmetros da query da URL, e o "?url=" do
// TiTiler (caminho do COG) sobrescreveria o endereço dos tiles. Vai direto ao
// servidor, sem o proxy do IDESP, que fica fora da máquina do dev e não
// alcança o TiTiler local.
export function XYZTileLayer(
  props: WMSTileLayerProps & { layer: { service: { url: string } & Alcance } }
) {
  const type = useMapType();
  const { url, limites, zoomMin, zoomMax } = props.layer.service;

  if (type.isCesium)
    return <TMSCesiumLayer {...props} url={url} alcance={{ limites, zoomMin, zoomMax }} />;

  // No 2D: abaixo do zoom mínimo a camada some; acima do máximo, o Leaflet amplia a
  // imagem do último nível em vez de pedir uma que não existe.
  return (
    <TileLayer
      url={url}
      opacity={props.opacity}
      zIndex={props.zIndex}
      maxZoom={props.maxZoom}
      {...(limites
        ? { bounds: [[limites[1], limites[0]], [limites[3], limites[2]]] as [[number, number], [number, number]] }
        : {})}
      {...(zoomMin !== undefined ? { minZoom: zoomMin } : {})}
      {...(zoomMax !== undefined ? { maxNativeZoom: zoomMax } : {})}
    />
  );
}

import { useLayer } from "../components/layer-painel/components/folder/hook";
import { getLayerName } from "../components/layer-painel/components/folder/item-properties";
import { WebServices } from "../service/geo.service";
import { useQuery } from "@tanstack/react-query";
import { uriBuilder } from "../utils/cn";
import { ContextMapService } from "../service/context-map";
import { get } from "react-hook-form";

// Últimos segmentos de caminho que identificam um endpoint OGC e, portanto,
// podem ser trocados por "wfs" com segurança.
const OWS_ENDPOINT_SEGMENTS = ["wms", "wfs", "ows"];

const DOWNLOAD_OUTPUT_FORMATS = [
  "application/json",
  "shape-zip",
  "kml",
  "gml3",
  "csv",
];

export type WfsCapabilities = {
  data: unknown;
  allowedOutput: string[];
  hasWFS: boolean;
  /** Endpoint efetivamente usado na sondagem — reaproveitado pelo GetFeature. */
  endpoint: string | null;
  /** Motivo da indisponibilidade, para log/diagnóstico. */
  reason?: string;
};

/**
 * Troca o último segmento OGC do `getMap` por "wfs", mantendo o resto do
 * caminho. É o endereço primário de sondagem: o GeoServer atende requisições
 * WFS no caminho do workspace, e trocar o caminho por conta própria é arriscado
 * (medido no homologa: /geoserver/idesp/wfs responde GetCapabilities mas não
 * conhece a camada, enquanto /geoserver/idesp/wms a atende normalmente).
 */
export function buildWfsEndpoint(getMap?: string): string | null {
  if (!getMap) return null;

  let url: URL;
  try {
    url = new URL(getMap.split("?")[0]);
  } catch {
    return null;
  }

  const segments = url.pathname.split("/").filter(Boolean);
  const last = segments[segments.length - 1]?.toLowerCase();

  if (last && OWS_ENDPOINT_SEGMENTS.includes(last))
    segments[segments.length - 1] = "wfs";
  else segments.push("wfs");

  url.pathname = `/${segments.join("/")}`;
  return url.toString();
}

/**
 * Endereço do WFS escopado no workspace, deduzido do prefixo do layerName
 * ("idesp:limite_municipal" -> /geoserver/idesp/wfs).
 *
 * Usado SOMENTE como segunda tentativa, quando o endereço primário responde
 * "Service WFS is disabled": no GeoServer o WFS global pode estar desligado
 * enquanto o do workspace segue publicado. Nunca substitui um endereço que já
 * funciona.
 */
export function buildWorkspaceWfsEndpoint(
  getMap?: string,
  layerName?: string,
): string | null {
  const workspace = layerName?.includes(":") ? layerName.split(":")[0] : null;
  if (!getMap || !workspace) return null;

  let url: URL;
  try {
    url = new URL(getMap.split("?")[0]);
  } catch {
    return null;
  }

  const segments = url.pathname.split("/").filter(Boolean);
  const geoserverIndex = segments.findIndex(
    (segment) => segment.toLowerCase() === "geoserver",
  );
  // A convenção /<workspace>/wfs só vale em GeoServer.
  if (geoserverIndex < 0) return null;

  url.pathname = `/${[...segments.slice(0, geoserverIndex + 1), workspace, "wfs"].join("/")}`;
  const scoped = url.toString();

  return scoped === buildWfsEndpoint(getMap) ? null : scoped;
}

function unavailable(reason: string, endpoint: string | null): WfsCapabilities {
  return { data: null, allowedOutput: [], hasWFS: false, endpoint, reason };
}

function parseAllowedOutput(catalog: unknown): string[] {
  // O documento varia entre versões do GeoServer; qualquer falha aqui não pode
  // derrubar a detecção — sem formatos, o download some, mas a tabela continua.
  try {
    const operations: { $name: string }[] = get(
      catalog,
      "wfs:WFS_Capabilities.ows:OperationsMetadata.ows:Operation",
    );

    const getFeatureParameter: { $name: string }[] = get(
      operations?.find?.((operation) => operation["$name"] === "GetFeature"),
      "ows:Parameter",
    );

    const outputFormat = getFeatureParameter?.find?.(
      (parameter) => parameter["$name"] === "outputFormat",
    );

    return (get(outputFormat, "ows:AllowedValues.ows:Value") ?? []).filter(
      (output: string) =>
        DOWNLOAD_OUTPUT_FORMATS.includes(output.toLowerCase()),
    );
  } catch {
    return [];
  }
}

/**
 * Sonda o WFS da camada e diz se ele está disponível.
 *
 * Esta resposta é a chave de roteamento da tabela "Consultar Dados": quando
 * `hasWFS` é falso, a tabela precisa operar em modo WMS em vez de tentar o
 * GetFeature e cair no fallback de erro. Por isso a query nunca lança — toda
 * falha vira `hasWFS: false` com um `reason` legível.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useGetCapabilities(service: any) {
  const { data: layer } = useLayer(service);

  return useQuery<WfsCapabilities>({
    queryKey: ["getcapabilities-wfs", layer],
    enabled: !!layer?.getMap,
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const layerName = getLayerName(layer) ?? service?.layerName;

      const probe = async (endpoint: string) => {
        const raw = await WebServices.getWebService(
          uriBuilder(endpoint, {
            service: "wfs",
            request: "GetCapabilities",
            version: null,
          }),
        );
        return typeof raw === "string" ? raw : "";
      };

      const primary = buildWfsEndpoint(layer?.getMap);
      if (!primary)
        return unavailable("Não foi possível derivar o endpoint WFS", null);

      // O GeoServer responde HTTP 200 mesmo quando recusa — a negativa vem no
      // corpo do documento, não no status.
      const candidates = [primary];
      let raw = "";
      let endpoint = primary;

      try {
        raw = await probe(primary);
      } catch {
        raw = "";
      }

      if (!raw.includes("WFS_Capabilities")) {
        // Segunda tentativa: WFS do workspace. Só entra quando o primário não
        // serviu, para nunca desviar um endereço que já funciona.
        const scoped = buildWorkspaceWfsEndpoint(layer?.getMap, layerName);
        if (scoped) {
          candidates.push(scoped);
          try {
            const scopedRaw = await probe(scoped);
            if (scopedRaw.includes("WFS_Capabilities")) {
              raw = scopedRaw;
              endpoint = scoped;
            }
          } catch {
            /* mantém o resultado do primário */
          }
        }
      }

      if (raw.includes("Service WFS is disabled"))
        return unavailable("WFS desabilitado no servidor", endpoint);

      if (!raw.includes("WFS_Capabilities"))
        return unavailable(
          `Nenhum GetCapabilities WFS em: ${candidates.join(", ")}`,
          endpoint,
        );

      const catalog = ContextMapService.parseXml(raw);

      return {
        data: catalog,
        allowedOutput: parseAllowedOutput(catalog),
        hasWFS: true,
        endpoint,
      };
    },
  });
}

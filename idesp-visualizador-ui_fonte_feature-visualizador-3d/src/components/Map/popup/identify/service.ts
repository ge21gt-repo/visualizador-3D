import { includes } from 'lodash';
/* eslint-disable @typescript-eslint/no-explicit-any */
import { httpClient, proxyClient } from "../../../../service/api";
import { useQuery } from "@tanstack/react-query";
import { featureCollection } from "../../../../service/context-map/mock";
import { promiseAllSettled, uriBuilder } from "../../../../utils/cn";
import {
  OrderBy,
  usePainelDataGrid,
} from "../../../data-grid/hook/usePainelDataGrid";
import { getLayerName, getTimeOfTimeline } from "../../../layer-painel/components/folder/item-properties";
import { ContextMapService } from "../../../../service/context-map";
import { useFormContext } from "react-hook-form";
import filterBuilder from "../../../../utils/Filter/FilterBuilder";

type layerDescription = {
  layerName: string;
  owsURL: string;
  owsType: string;
  typeName: string;
};

type FeatureCollectionProps = {
  page?: number;
  pageSize?: number;
  layerName?: string;
  server?: string;
  cql?: string;
  body?: string;
  auth?: string;
  xmlFilter?: string;
  orderBy?: OrderBy;
};

export class FeatureCollection {
  cql;
  body;
  layerName;
  server;
  auth;

  constructor({ layerName, server, cql, auth, body }: FeatureCollectionProps) {
    this.cql = cql;
    this.body = body;
    this.layerName = layerName;
    this.server = server;
    this.auth = auth;
  }

  setCqlFilter(cql: any) {
    this.cql = cql;

    return this;
  }

  setLayer(layerName: any) {
    this.layerName = layerName;
  }

  static cqlPoint(latlng: any) {
    return `DWITHIN(the_geom, POINT(${latlng.lng} ${latlng.lat}),1000000,meters)`;
  }

  _createURL(): [string, object] {
    return [
      `${this.server.split("?")[0]}`,
      {
        params: {
          service: "WFS",
          version: "1.1.0",
          request: "GetFeature",
          typeName: this.layerName,
          cql_filter: this.cql,
          outputFormat: "application/json",
        },
        credentials: true,
        headers: {
          Authorization: this.auth,
        },
      },
    ];
  }

  async getFeature(filter: string, startPosition = 0, pageSize = 10, orderBy?: OrderBy) {
    if (!this.server) throw new Error("Server not defined");

    // Ordenação escolhida pelo usuário + uma coluna de desempate sempre no fim.
    // Paginar por `startIndex` só é estável se a ordem for total: ordenando por
    // um campo com empates (ex.: o booleano `geometriaaproximada`, que era o
    // escolhido antes) o banco devolve os empatados em ordem arbitrária a cada
    // página — medido em dradt_mvw_lml_municipio_a_2021: das 645 linhas
    // paginadas só 636 eram únicas (9 municípios repetidos, 9 sumidos).
    const userSort: [string, string][] = orderBy ? Array.from(orderBy.entries()) : [];
    const tiebreaker = await FeatureCollection.getTiebreakerField({
      server: this.server,
      layerName: this.layerName ?? "",
    });

    const sortProperties = [...userSort];
    if (tiebreaker && !userSort.some(([field]) => field === tiebreaker))
      sortProperties.push([tiebreaker, "ASC"]);

    const builder = filterBuilder();
    const sortBy = sortProperties.length
      ? builder.sort(sortProperties.map(([field, order]) => builder.property(field).sort(order)))
      : "";

    // Camadas sem chave primária (views materializadas, como
    // idesp:dradt_mvw_lml_municipio_a_2021) não têm ordem natural: com
    // `startIndex` e sem `SortBy` o GeoServer responde
    // "Cannot do natural order without a primary key" e a tabela inteira cai.
    // Sem ordenação, então, não paginamos — melhor a primeira página do que erro.
    const paging = sortBy
      ? `startIndex="${startPosition}" maxFeatures="${pageSize}"`
      : `maxFeatures="${pageSize}"`;

    // `<ogc:Filter>` vazio é inválido no Filter Encoding; só emitimos quando há filtro.
    const filterElement = filter?.trim()
      ? `<ogc:Filter>${filter}</ogc:Filter>`
      : "";

    const response = await proxyClient.post(
      `${this.server}?service=WFS&outputFormat=json`,
      `
        <wfs:GetFeature service="WFS" version="1.1.0" xmlns:gml="http://www.opengis.net/gml" xmlns:wfs="http://www.opengis.net/wfs" xmlns:ogc="http://www.opengis.net/ogc" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.opengis.net/wfs http://schemas.opengis.net/wfs/1.1.0/wfs.xsd" ${paging}>
            <wfs:Query typeName="${this.layerName}" srsName="EPSG:4326">
                ${filterElement}
                ${sortBy}
            </wfs:Query>
        </wfs:GetFeature>
        `,
      {
        headers: {
          "Content-Type": "text/xml",
          ...(this.auth ? { authorization: this.auth } : {}),
        },
      },
    );
    return response.data;
  }
  /*
        <ogc:And>
            <Intersects>
                <PropertyName>the_geom</PropertyName>
                <gml:Point>
                    <gml:coordinates decimal="." cs=" " ts="_">${latlng.lng} ${latlng.lat}</gml:coordinates>
                </gml:Point>
            </Intersects>
        </ogc:And>
    */
  async getFeatureCollection() {
    try {
      const response = await proxyClient.get(...this._createURL());
      if (!response.data.features) throw new Error("Error fetching data");
      return response.data.features;
    } catch (error) {
      // const response = await axios.get(...this._createURL());
      return featureCollection.features;
    }
  }

  private static tiebreakerCache = new Map<string, Promise<string | null>>();

  /**
   * Coluna usada como último critério do SortBy para tornar a paginação
   * determinística. Preferimos algo com cara de identificador (id, fid, gid,
   * cod…, id…); na falta, o primeiro número ou texto. Booleanos e geometria
   * ficam de fora: empatam demais para desempatar alguma coisa.
   *
   * Cacheado por camada — antes o DescribeFeatureType era refeito a cada página.
   */
  static getTiebreakerField(service: { server: string; layerName: string }) {
    const cacheKey = `${service.server}|${service.layerName}`;
    const cached = FeatureCollection.tiebreakerCache.get(cacheKey);
    if (cached) return cached;

    const promise = FeatureCollection.describeFeatureType(service)
      .then((properties: { name: string; type: string }[]) =>
        pickTiebreakerField(properties),
      )
      .catch((error) => {
        console.error(error);
        FeatureCollection.tiebreakerCache.delete(cacheKey);
        return null;
      });

    FeatureCollection.tiebreakerCache.set(cacheKey, promise);
    return promise;
  }

  static async describeFeatureType(service: { server: string; layerName: string }) {
    if (!service.server) throw new Error('Server not defined');
    const response = await proxyClient.get(decodeURIComponent(uriBuilder(service.server, {
      request: 'DescribeFeatureType',
      typeName: service.layerName,
      outputFormat: 'application/json',
      service: 'WFS',
      version: '1.1.0',
    })));
    return response.data.featureTypes[0].properties;
  }
  static async describeFeature(service: any) {
    if (!service.server) throw new Error('Server not defined');
    const response = await proxyClient.get(decodeURIComponent(uriBuilder(service.server, {
      request: 'DescribeFeatureType',
      typeName: service.layerName,
      outputFormat: 'application/json',
      service: 'WFS',
      version: '1.1.0',
    })));
    return response.data;
  }

  static async describeLayer(layer: any): Promise<FeatureCollection[]> {
    const response = await httpClient.get(
      `${layer.url}?service=WMS&outputFormat=application/json&request=DescribeLayer&layers=${layer.typeName}&version=1.1.1`,
    );
    return response.data.layerDescriptions.map(
      (description: layerDescription) =>
        new FeatureCollection({
          layerName: description.layerName,
          server: description?.owsURL,
          cql: layer?.CQL_FILTER ?? "",
          auth: layer?.auth,
        }),
    );
  }
}

export function GetFeature(service: FeatureCollectionProps) {
  const { service: ogcService } = usePainelDataGrid();

  const featureCollection = new FeatureCollection({
    ...service,
  });

  return useQuery({
    queryKey: [
      "feature-collection",
      {
        service,
        featureCollection,
        ogcService,
        body: service.xmlFilter,
        order: service.orderBy?.key,
      },
    ],
    queryFn: async () =>
      await featureCollection.getFeature(
        service.xmlFilter,
        service?.page,
        service?.pageSize,
        service.orderBy,
      ),
  });
}

export function GetDescribeFeature(service: FeatureCollectionProps) {
  return useQuery({
    queryKey: ["describe-feature", { service }],
    refetchInterval: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
    retry: false,
    staleTime: Infinity,
    queryFn: async () => await FeatureCollection.describeFeatureType(service),
  });
}

export function GetFeatureInfoList(services: FeatureCollectionProps[], layers: any, identify: any) {
  const form = useFormContext();
  const time = getTimeOfTimeline(form.watch("timeline"));

  return useQuery({
    queryKey: ["feature-collections", { services, layers, identify, time }],
    queryFn: async () =>
      await promiseAllSettled(
        ...(services.map((s, index) =>
          proxyClient.get(
            decodeURIComponent(
              uriBuilder(layers[index]?.getMap ?? ContextMapService.getGetFeatureLink(layers[index]) ?? "", {
                SERVICE: "WMS",
                request: "GetFeatureInfo",
                REQUEST: "GetFeatureInfo",
                width: "11",
                height: "11",
                x: "5",
                y: "5",
                i: "5",
                j: "5",
                ...(time && { time }),
                SRS: "EPSG:4326",
                FEATURE_COUNT: "50",
                QUERY_LAYERS: getLayerName(layers[index]),
                LAYERS: getLayerName(layers[index]),
                INFO_FORMAT: "application/json",
                bbox: identify.bbox,
              }),
            ),
            {
              headers: {
                // flag interna consumida pelo interceptor do proxyClient
                // (escolhe o proxy sem cache); não é enviada na requisição.
                'x-proxy-uncache': 'true',
              }
            }
          )
        ) as any)
      ),
  });
}

export function GetFeatureInfo(service: FeatureCollectionProps, identify: any) {
  return useQuery({
    queryKey: ["feature-collection", { service, identify }],
    queryFn: async () =>
      await proxyClient.get(
        decodeURIComponent(
          uriBuilder(service.server, {
            SERVICE: "WMS",
            request: "GetFeatureInfo",
            REQUEST: "GetFeatureInfo",
            width: "101",
            height: "101",
            x: "50",
            y: "50",
            i: "50",
            j: "50",
            SRS: "EPSG:4326",
            FEATURE_COUNT: "99999",
            QUERY_LAYERS: service.layerName,
            LAYERS: service.layerName,
            INFO_FORMAT: "application/json",
            bbox: identify.bbox,
          }),
        ),
      ),
  });
}

export function DescribeFeature(service: FeatureCollectionProps) {
  return useQuery({
    queryKey: ["feature-collection", { service }],
    refetchInterval: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
    retry: false,
    staleTime: Infinity,
    queryFn: async () =>
      await proxyClient.get(
        decodeURIComponent(
          uriBuilder(service.server!, {
            request: "DescribeFeatureType",
            typeName: service.layerName!,
            outputFormat: "application/json",
            service: "WFS",
            version: "1.1.0",
          }),
        ),
      ),
  });
}

const NUMERIC_TYPES = /:(int|integer|long|short|decimal|double|float|number)$/i;
const TEXT_TYPES = /:string$/i;
const ID_LIKE_NAMES = /^(id|fid|gid|ogc_fid|objectid|pk|cod|codigo)$|^(id|cod)_?|_id$/i;

/** Escolhe a coluna de desempate do SortBy — ver `getTiebreakerField`. */
export function pickTiebreakerField(
  properties: { name: string; type: string }[] = [],
): string | null {
  const scalar = properties.filter(
    ({ type }) => !type?.includes("gml:") && (NUMERIC_TYPES.test(type) || TEXT_TYPES.test(type)),
  );

  const byPriority = [
    scalar.find(({ name, type }) => ID_LIKE_NAMES.test(name) && NUMERIC_TYPES.test(type)),
    scalar.find(({ name }) => ID_LIKE_NAMES.test(name)),
    scalar.find(({ type }) => NUMERIC_TYPES.test(type)),
    scalar[0],
  ];

  return byPriority.find(Boolean)?.name ?? null;
}

/**
 * Extensão da camada normalizada para o BBOX do WMS 1.1.1 em EPSG:4326,
 * que espera "minx,miny,maxx,maxy" — ou seja, oeste,sul,leste,norte.
 *
 * O `getBounds` do folder-item devolve o formato do Leaflet
 * ([[sul, oeste], [norte, leste]]) e não serve aqui: enviado direto, inverte
 * latitude com longitude e a consulta cai fora da camada.
 */
export function getWmsBBox(data: any): string | null {
  const geographic = data?.["EX_GeographicBoundingBox"];
  if (geographic) {
    const { westBoundLongitude, southBoundLatitude, eastBoundLongitude, northBoundLatitude } = geographic;
    return [westBoundLongitude, southBoundLatitude, eastBoundLongitude, northBoundLatitude].join(",");
  }

  const owsBBox = data?.catalog?.["ows:BoundingBox"];
  const lower = owsBBox?.["ows:LowerCorner"]?.split?.(" ");
  const upper = owsBBox?.["ows:UpperCorner"]?.split?.(" ");
  if (lower?.length === 2 && upper?.length === 2)
    return [lower[0], lower[1], upper[0], upper[1]].join(",");

  return null;
}

type FeatureInfoAllOptions = {
  bbox: string | null;
  cqlFilter?: string;
  featureCount?: number;
  enabled?: boolean;
};

/**
 * Lê os atributos de uma camada usando apenas WMS, para workspaces em que o
 * WFS não está publicado.
 *
 * O truque é consultar o pixel central com um BUFFER (parâmetro do GeoServer)
 * de meia imagem: a área de busca cobre o BBOX inteiro, então o GetFeatureInfo
 * devolve todas as feições da extensão em vez de só as que caem sob o cursor.
 * (A versão antiga consultava o pixel central sem buffer e recortava ~1% da
 * camada.)
 *
 * O tamanho da imagem importa: o GeoServer arredonda as geometrias devolvidas
 * para a resolução do pixel. Com 1x1 os municípios de SP vinham com
 * coordenadas em graus inteiros e o zoom da linha caía no lugar errado; com
 * 1001x1001 a precisão fica em ~1 km na extensão do estado (medido: 645
 * feições, ~690 KB, < 1 s).
 *
 * Fixamos a versão 1.1.1 de propósito: a 1.3.0 troca a ordem dos eixos em
 * EPSG:4326 e exigiria inverter o BBOX.
 */
const FEATURE_INFO_ALL_SIZE = 1001;
const FEATURE_INFO_ALL_CENTER = Math.floor(FEATURE_INFO_ALL_SIZE / 2);

export function GetFeatureInfoAll(
  service: { server?: string; layerName?: string },
  { bbox, cqlFilter, featureCount = 5000, enabled = true }: FeatureInfoAllOptions,
) {
  return useQuery({
    queryKey: [
      "feature-info-all",
      { server: service.server, layerName: service.layerName, bbox, cqlFilter, featureCount },
    ],
    enabled: enabled && !!service.server && !!service.layerName && !!bbox,
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    queryFn: async () => {
      const response = await proxyClient.get(
        decodeURIComponent(
          uriBuilder(service.server!, {
            SERVICE: "WMS",
            VERSION: "1.1.1",
            REQUEST: "GetFeatureInfo",
            SRS: "EPSG:4326",
            BBOX: bbox!,
            WIDTH: String(FEATURE_INFO_ALL_SIZE),
            HEIGHT: String(FEATURE_INFO_ALL_SIZE),
            X: String(FEATURE_INFO_ALL_CENTER),
            Y: String(FEATURE_INFO_ALL_CENTER),
            BUFFER: String(FEATURE_INFO_ALL_CENTER + 1),
            QUERY_LAYERS: service.layerName!,
            LAYERS: service.layerName!,
            INFO_FORMAT: "application/json",
            FEATURE_COUNT: String(featureCount),
            ...(cqlFilter ? { CQL_FILTER: cqlFilter } : {}),
          }),
        ),
      );

      const payload = response.data;

      // Exceção do GeoServer chega como XML/texto com HTTP 200.
      if (typeof payload === "string")
        throw new Error(
          payload.includes("ServiceException")
            ? "O servidor recusou a consulta de atributos desta camada."
            : "Resposta inesperada do servidor ao consultar atributos.",
        );

      const features: GeoJSON.Feature[] = payload?.features ?? [];

      return {
        features,
        // Sem WFS não há contagem total; se vier exatamente o teto pedido,
        // provavelmente há mais feições e a lista está truncada.
        truncated: features.length >= featureCount,
      };
    },
  });
}

import { useQuery } from "@tanstack/react-query";
import { httpClient, proxyClient } from "../api";
import {
  bases,
  cswLayerType,
  EXTENSAO_ESTADO_SP,
  pasta3D,
  sideBar,
  TITULO_PASTA_3D
} from "../mock/context-map";
import { XMLParser, XMLBuilder } from "fast-xml-parser";
import { recordType } from "./mock";
import { UseFormReturn } from "react-hook-form";
import { useEffect, useMemo } from "react";
import { uriBuilder, uriBuilderByLocation } from "../../utils/cn";
import { useLocation, useNavigate } from "react-router-dom";
import { createUrl } from "../../components/ui/side-bar/actions/save-context";
import { getIdentifier } from "../../components/ui/Catalog/components/Card";
import { toast } from "../../components/ui/toast/use-toast";
import { WebServices } from "../geo.service";
import { getAnnotations } from "../annotations/index.service";
import { takeWorkingContext } from "./working-state";
import { useCatalogActions } from "../../store/catalogStore";
import { ogcProperty } from "../../utils/Filter/ogc";
import { KeycloakService } from "../auth/useKc";

export class ContextMapService {
  private url: string;
  private context: string;

  constructor(url: string, context: string) {
    this.url = url;
    this.context = context;
  }

  public getUrl(): string {
    return this.url + "/" + this.context;
  }

  private static parseRecord(record: any) {
    return record["csw:GetRecordByIdResponse"]["csw:Record"];
  }

  public static parseXml(xml: string) {
    return new XMLParser({
      allowBooleanAttributes: true,
      attributeNamePrefix: "$",
      ignoreAttributes: false,
      parseTagValue: true,
      isArray(tagName) {
        if (["CssParameter", "AllowedValues", "wcs:CoverageSummary"].concat(Object.keys(ogcProperty)).includes(tagName)) {
          return true
        }
      },
      parseAttributeValue: true,
    }).parse(xml);
  }

  public static toXml(xml: any) {
    return new XMLBuilder({
      attributeNamePrefix: "$",
      ignoreAttributes: false,
      suppressEmptyNode: true,
      format: true,
    }).build(xml);
  }

  private static getUrlOnlineSource(capabilities: any) {
    const url =
      capabilities["WMS_Capabilities"]["Capability"]["Request"]["GetMap"][
      "DCPType"
      ]["HTTP"]["Get"]["OnlineResource"]["$xlink:href"];

    const list = url.split("/ows");
    if (list.length > 1) return list[0] + "/wms";

    return url.split("?")[0];
  }

  private static addWorkspace(url: string, layerName: string) {
    if (!url || !layerName || url?.match?.(/egov.santos/)) return url;

    let origin: string;
    let pathname: string;
    try {
      ({ origin, pathname } = new URL(url));
    } catch {
      return url;
    }

    // ows, wms, wfs, wcs — só o path é analisado, para não casar
    // acidentalmente com "wms"/"ows"/... presentes no host (ex.: um
    // subdomínio "wms.exemplo.com" seguido da barra dupla de "http://").
    const list = pathname.split(new RegExp("/(ows|wms|wfs|wcs)"));
    if (list.length > 1) {
      const workspace = layerName.split(":")[0];
      // Se a url já contém o workspace em algum segmento (ex.: quando o
      // catálogo já foi cadastrado com uma url específica do workspace/camada),
      // não inserir de novo — evita duplicar o segmento (.../workspace/workspace/wms).
      if (workspace && !list[0].split("/").includes(workspace)) {
        if (list[2])
          return origin + list[0] + "/" + workspace + "/" + list[1] + list[2];
        return origin + list[0] + "/" + workspace + "/" + list[1];
      }
    }
    return url;
  }

  private static parseCapabilites(capabilities: any, layerName?: string) {
    const catalog = capabilities["WMS_Capabilities"]["Capability"]["Layer"];
    const layers = catalog["Layer"];
    const urlGetMap = this.getUrlOnlineSource(capabilities);

    if (layers instanceof Array) {
      if (layerName) {
        // Nome exato primeiro: no capabilities de uma workspace o "includes"
        // pegaria "bairros_lotes" no lugar de "lotes", se viesse antes.
        const shortName = layerName.split(":")[1];
        const Layer =
          layers.find((layer) => {
            // o parser do XML transforma nomes numéricos em number
            const name = layer?.["Name"];
            if (name == null) return false;
            return String(name) === layerName || String(name) === shortName;
          }) ??
          layers.filter((layer) =>
            layer?.["Name"]?.includes?.(layerName),
          )?.[0] ??
          layers.filter((layer) =>
            layer?.["Name"]?.includes?.(layerName.split(":")[1]),
          )?.[0] ??
          layers[0];
        return {
          ...catalog,
          ...Layer,
          getMap: urlGetMap,
          Layer,
        };
      }
      return {
        ...catalog,
        getMap: urlGetMap,
        Layer: layers.map((layer) => ({
          ...layer,
          getMap: this.addWorkspace(urlGetMap, layer?.["Name"]),
        })),
      };
    }
    return {
      ...catalog,
      ...layers,
      Layer: [{
        ...layers,
        getMap: this.addWorkspace(urlGetMap, layers?.["Name"]),
      }],
      getMap: urlGetMap,
    };
  }

  public static getGetFeatureLink(record: any) {
    if (record?.catalog)
      return this.getGetMapLink(record?.catalog)?.split("/ows")[0] + "/wfs";
    if (record?.service?.service?.url)
      return record.service.service.url.split("/ows")[0] + "/wfs";
  }

  public static async getRecordById(service: cswLayerType) {
    const response = await proxyClient.post(
      service.url,
      `<?xml version="1.0" encoding="UTF-8"?>
            <csw:GetRecordById xmlns:csw="http://www.opengis.net/cat/csw/2.0.2" service="CSW" version="2.0.2">
            <csw:Id>${service.id}</csw:Id>
            <csw:ElementSetName>full</csw:ElementSetName>
        </csw:GetRecordById>`,
      { headers: { "Content-Type": "application/xml" } },
    );
    return this.parseRecord(this.parseXml(response.data));
  }

  public static async getRecords({
    url,
    currentPage,
    filter,
    pageSize,
    subject,
  }: any) {
    const data = await WebServices.getCatalogService(
      url,
      currentPage,
      pageSize,
      filter,
      subject,
    ).then((res) =>
      new XMLParser({
        allowBooleanAttributes: true,
        attributeNamePrefix: "$",
        ignoreAttributes: false,
        parseAttributeValue: true,
      }).parse(res),
    );
    return data;
  }

  public static getUriByProtocols(
    list: recordType["dc:URI"] = [],
    ...protocols: string[]
  ) {
    try {
      const compareProtocol =
        (link: any) => (isTrue: boolean, protocol: string) =>
          isTrue ? isTrue : (link?.["$protocol"] as string)?.includes(protocol);
      const reduced = list?.filter?.((link) =>
        protocols.reduce(compareProtocol(link), false),
      );
      return reduced;
    } catch (e) {
      console.log(e);
    }
    return [];
  }

  public static getURIsByProtocols(
    record: recordType,
    protocols: string[] = ["http-get-map", "OGC:WMS"],
  ) {
    if (!record) return;
    const items = record["dc:URI"] ?? [];
    const isArray = items instanceof Array;
    const list = isArray ? items : items ? [items] : [];
    return this.getUriByProtocols(list, ...protocols)?.[0];
  }

  public static getCapabilitiesLink(record: recordType) {
    if (!record) return;
    const items = record["dc:URI"] ?? [];
    const isArray = items instanceof Array;
    const list = isArray ? items : items ? [items] : [];
    if (record?.["dct:references"])
      return record?.["dct:references"]?.[0]?.["#text"];
    const mapLink = this.getUriByProtocols(
      list,
      "http-get-map",
      "OGC:WMS",
    )?.[0];
    if (!mapLink) return;
    return this.getGetMapUrl(mapLink["#text"], mapLink["$name"]);
  }

  public static getGetMapService(record: recordType) {
    if (!record) return;
    const items = record["dc:URI"] ?? [];
    const mapLink = this.getUriByProtocols(items, "http-get-map", "OGC:WMS")?.[0];

    return mapLink;
  }

  public static removeBugChars(txt: string) {
    if (!txt) return txt;
    return String(txt)
      .replace(/(&#xA;)/g, "")
      .replace(/%20/g, "")
      .replace(/\s+/g, "");
  }

  public static getGetMapUrl(url: string, layerName: string) {
    if (!url) return url;
    return this.removeBugChars(
      url,
      // .replace("/ows", "/" + layerName?.replace?.(":", "/") + "/ows")
    );
  }

  public static getGetMapLink(record: recordType) {
    if (!record) return;
    const items = record["dc:URI"] ?? [];
    const isArray = items instanceof Array;
    const list = isArray ? items : items ? [items] : [];
    const mapLink = this.getUriByProtocols(
      list,
      "http-get-map",
      "OGC:WMS",
    )?.[0];

    return this.getGetMapUrl(mapLink["#text"], mapLink["$name"]);
  }

  public static getCapabilitiesLink_1_3_0(record: recordType) {
    let url = this.getCapabilitiesLink(record);
    if (!url) return "";
    url = uriBuilder(url.split("?")[0], {
      request: "GetCapabilities",
      version: "1.3.0",
      service: "wms",
    });
    return url;
  }

  public static async getCapabilitiesByRecord(record: recordType) {
    // TODO: arrumar a url do getCapabilities
    const url = this.getCapabilitiesLink_1_3_0(record);
    if (!url) return { catalog: record };

    try {
      const capabilities = await this.getCapabilities({
        type: "ows",
        id: getIdentifier(record?.["dc:identifier"]),
        url,
      });

      return { ...capabilities, catalog: record };
    } catch (err) {
      console.error(err);
      return { catalog: record };
    }
  }
  public static async getCapabilities(
    service: any,
  ) {
    const url = service.url; // .replace("http://", "https://");
    let response;
    if (service?.username && service?.password) {
      response = await proxyClient.get(url, {
        headers: {
          'Authorization': `Basic ${btoa(`${service.username}:${service.password}`)}`
        }
      });
    } else {
      response = await proxyClient.get(url);
    }
    // TODO: caso venha mais de uma camada, e filtrar pelo nome da camada
    return this.parseCapabilites(
      this.parseXml(response.data),
      service?.layerName,
    );
  }
  public static async getLayerDrawerGe(service: cswLayerType) {
    const token = sessionStorage.getItem("token");

    if (!token) throw new Error("Token not found");
    const auth = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
    const urlBase = service.url.split("?")[0];
    const url = service?.id ? `${urlBase}/${service.id}` : service.url;
    const { data: theme } = await httpClient.get(url, auth);

    if (!service?.id) return theme;

    let geometries = [];
    if (service.id) {
      try {
        geometries = (
          await httpClient.get(`${urlBase}/${service.id}/geometry`, auth)
        ).data;

        return {
          ...theme,
          geometries,
        };
      } catch (e) {
        /* */
      }
    }
    return theme;
  }

  public static async getDescribeFeatureType(response: any) {
    console.log({ response });
  }

  public static async getService(service: cswLayerType, kc?: KeycloakService) {
    if (!service.url) return;
    // "3d": Cesium3DBuildingsLayer lê layer.service.url direto, não precisa
    // buscar/analisar nada aqui — só não pode devolver `undefined` (o
    // react-query trata isso como erro de query, "Query data cannot be
    // undefined").
    if (service.type === "3d") return null;
    // "xyz": tiles z/x/y prontos (ex.: a ortofoto COG pelo TiTiler) — também
    // não tem GetCapabilities; o XYZTileLayer usa só o service.url.
    // Camada vinculada a um relevo (sombreado MDS/MDT, 10/12): antes de aparecer no
    // painel, baixa UM quadradinho da região da estação. Se falhar, o erro esconde o
    // item, como uma camada WMS cujo servidor não responde (decisão do Renato).
    if (service.type === "xyz") {
      if ((service as any).relevo) await testarQuadradinho(service.url);
      return null;
    }
    let response;
    if (service.type === "annotations" || service.type === "dialogs") {
      if (!kc.isAuthenticaded) throw new Error("Usuário não autenticado para acessar " + service.type);
      return getAnnotations(service.url);
    }

    if (service.type === "drawer-ge-wfs")
      response = await this.getLayerDrawerGe(service);
    if (service.type === "csw") {
      if (service.id)
        response = await this.getCapabilitiesByRecord(
          await this.getRecordById(service),
        );
      else response = await this.getRecords(service);
    }
    if (service.type === "ows") {
      response = await this.getCapabilities(service);
    }
    return response;
  }
}

// Quadradinho z15 que contém a Estação Jundiaí (lon −46,87239 / lat −23,19521): fica
// dentro das áreas do MDS e do MDT. Numeração XYZ do Web Mercator, como no Google/OSM.
async function testarQuadradinho(modelo: string) {
  const z = 15;
  const lon = -46.87239;
  const lat = (-23.19521 * Math.PI) / 180;
  const n = 2 ** z;
  const x = Math.floor(((lon + 180) / 360) * n);
  const y = Math.floor(((1 - Math.log(Math.tan(lat) + 1 / Math.cos(lat)) / Math.PI) / 2) * n);
  const url = modelo
    .replace("{z}", String(z))
    .replace("{x}", String(x))
    .replace("{y}", String(y));
  const resposta = await fetch(url);
  if (!resposta.ok) throw new Error(`Camada indisponível (${resposta.status}): ${url}`);
}

export function GetContextInfo({
  form,
}: {
  form: UseFormReturn<any, any>;
  service?: ContextMapService;
}) {
  const location = useLocation();
  const contexto = useMemo(
    () => new URLSearchParams(location.search).get("contexto"),
    [location.search],
  );

  const url = createUrl(contexto);

  const query = useQuery({
    queryKey: ["context-map-info", { url, contexto }],
    queryFn: async () => {
      if (!contexto) return { title: "Novo contexto" };
      const { data } = await httpClient.get(url);
      return data;
    },
  });
  useEffect(() => {
    if (query.data) form.reset(query.data);
  }, [form, query.data]);
  return { ...query, data: form.watch() };
}

// Acrescenta a pasta do 3D de Jundiaí (construções, potencial e ortofoto) ao
// contexto, venha ele do banco ou do padrão local. Uma cópia antiga da pasta
// (salva junto com o contexto por quem tem perfil de edição) é trocada pela
// atual, para os endereços acompanharem o ambiente e a pasta não duplicar.
//
// O mesmo vale para as ferramentas do 3D na barra lateral: a lista de botões de um
// contexto salvo é anterior a elas e, sem isto, no 3D sobravam só o globo e o relógio.
function comRecursos3D(contexto: any) {
  if (!contexto) return contexto;
  const outras = (contexto.folders ?? []).filter(
    (pasta: any) => pasta?.title !== TITULO_PASTA_3D
  );
  return {
    ...contexto,
    sideBar: comFerramentas3D(contexto.sideBar),
    folders: [...outras, pasta3D]
  };
}

const FERRAMENTAS_3D = ["Info3DBtn", "SelecaoPotencialBtn"];

// Entram logo depois do globo. Contexto sem o globo não tem 3D, e fica como está.
function comFerramentas3D(barra: any) {
  const meio: string[] | undefined = barra?.actions?.middle;
  const globo = meio?.indexOf("CesiumToggle") ?? -1;
  if (!meio || globo < 0) return barra;
  const faltam = FERRAMENTAS_3D.filter((acao) => !meio.includes(acao));
  return {
    ...barra,
    actions: {
      ...barra.actions,
      middle: [...meio.slice(0, globo + 1), ...faltam, ...meio.slice(globo + 1)]
    }
  };
}

export function GetContextMap({
  form,
}: {
  form: UseFormReturn<any, any>;
  service?: ContextMapService;
}) {
  const { setCatalog } = useCatalogActions();
  const navigate = useNavigate();
  const location = useLocation();
  const contexto = useMemo(
    () => new URLSearchParams(location.search).get("contexto"),
    [location.search],
  );

  const url = createUrl(contexto);

  const query = useQuery({
    queryKey: ["context-map", { url, contexto }],
    queryFn: async () => {
      const defContext = comRecursos3D({
        bases,
        sideBar,
        folders: [
          {
            title: "Default",
            open: true,
            folder: "Folder",
            layers: [],
          },
        ],
      });

      if (!contexto) {
        try {
          const { data } = await httpClient.get(url + "/default");
          return data?.context ? comRecursos3D(JSON.parse(data.context)) : defContext;
        } catch (error) {
          console.error(error);
        }
        return defContext;
      }
      try {
        const { data } = await httpClient.get(url);
        return data?.context ? comRecursos3D(JSON.parse(data.context)) : defContext;
      } catch (error) {
        toast({
          title: "Erro ao carregar contexto",
          description: query.error?.message,
          duration: 5000,
        });
        navigate(uriBuilderByLocation(location, { contexto: null }));
      }
    },
    retry: false,
    refetchOnMount: false,
    refetchIntervalInBackground: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (query.data) {
      // Se há um estado de trabalho não salvo deste contexto (ex.: o usuário
      // saiu para responder um formulário e voltou), restaura-o em vez do
      // contexto salvo no backend, para não perder camadas e ajustes feitos.
      const workingState = takeWorkingContext(contexto);
      if (workingState) {
        form.reset(workingState);
      } else {
        const defaultLayers = form.getValues("folders.0.layers")
        form.reset(query.data);
        if (defaultLayers?.length == 1) {
          const newLayers = form.getValues("folders.0.layers")
          form.setValue("folders.0.layers", [...defaultLayers, ...newLayers])
        }

        if (query.data?.catalog) setCatalog(query.data.catalog);
      }

      // O parâmetro "bbox" da URL (sul,oeste,norte,leste) tem prioridade
      // sobre o extent salvo no contexto — usado para restaurar a visão do
      // mapa ao retornar de outra página (ex.: preenchimento de formulário).
      const bboxParam = new URLSearchParams(location.search).get("bbox");
      if (bboxParam) {
        const [south, west, north, east] = bboxParam.split(",").map(Number);
        if ([south, west, north, east].every(Number.isFinite)) {
          form.setValue("map-extent", [
            [south, west],
            [north, east],
          ]);
        }
      }

      // O reset acima troca o formulário inteiro e apaga a extensão inicial
      // (App.tsx) quando o contexto não traz a sua. Sem extensão, o 2D abria no
      // mapa-múndi e o 3D na visão padrão do Cesium, sobre a América do Norte.
      if (!form.getValues("map-extent"))
        form.setValue("map-extent", EXTENSAO_ESTADO_SP);
    }
  }, [form, query.data]);

  return { ...query, data: form.watch() };
}

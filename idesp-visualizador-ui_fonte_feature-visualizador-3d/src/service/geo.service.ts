import { TTuple } from "../contracts";
import { XMLParser } from "fast-xml-parser";
import { CapabilitiesUtil } from "../utils/CapabilitiesUtil";
import { bodyGetRecordsCSW } from "../constants/geo.xmlbody";
import { proxyClient } from "./api";

export type TBoundingBox = {
  CRS: string;
  maxx: string;
  maxy: string;
  minx: string;
  miny: string;
};

export type LayerHttpResult = {
  Abstract: string;
  Name: string;
  Title: string;
  CRS: string;
  BoundingBox: {
    $: TBoundingBox;
  }[];
};

export class WebServices {
  static async getCatalogService(
    url: string,
    startPosition: number,
    pageSize?: number,
    filter?: string,
    subject?: string[],
  ): Promise<string> {
    const { data: httpResponse } = await proxyClient.post(
      url,
      bodyGetRecordsCSW(startPosition, pageSize, filter, subject),
      {
        headers: { "Content-Type": "text/xml" },
      },
    );

    return httpResponse;
  }

  static async getWebService(url: string): Promise<string> {
    const { data: httpResponse } = await proxyClient.get(url);

    return httpResponse;
  }
}

type TConvertToLayer = {
  typeName: string;
  title: string;
  url?: string;
  bbox?: [TTuple, TTuple];
};
export type TServices = "CSW" | "WFS" | "WMS";

export class GeoServices extends WebServices {
  static async convertToLayers(
    xml: string,
    service: TServices,
  ): Promise<TConvertToLayer[]> {
    const parser = new XMLParser();
    return CapabilitiesUtil[service](await parser.parse(xml));
  }

  static async getCapabilities(url: string, service: string): Promise<string> {
    // TODO: ao realizar requisição WMS tentar buscar também o WFS da camada solicitada

    if (service == "CSW") return "";

    return this.getWebService(url, service);
  }
}

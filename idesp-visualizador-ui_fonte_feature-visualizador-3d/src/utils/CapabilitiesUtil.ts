import { getIdentifier } from "../components/ui/Catalog/components/Card";
import { TTuple } from "../contracts";
import { LayerHttpResult, TBoundingBox } from "../service/geo.service";

export type CapabilitiesWMSObj = {
  WMS_Capabilities: {
    Capability: {
      Layer: {
        Layer: LayerHttpResult[];
      };
    };
  };
};
export type CapabilitiesWFSObj = {
  "wfs:WFS_Capabilities": {
    FeatureTypeList: {
      FeatureType: LayerHttpResult[];
    };
  };
};
export type CapabilitiesCSWObj = {
  "csw:GetRecordsResponse": {
    "csw:SearchResults": {
      $: {
        elementSet: string;
        nextRecord: string;
        numberOfRecordsMatched: string;
        numberOfRecordsReturned: string;
      };
      "csw:Record": {
        "dc:identifier": string;
        "dc:title": string;
        "dct:references": {
          _: string;
        };
      }[];
    };
  };
};
export type TXmlParse = {
  WMS: CapabilitiesWMSObj;
  WFS: CapabilitiesWFSObj;
  CSW: CapabilitiesCSWObj;
};
export type TGetCRS = {
  crs: string;
  bbox: TBoundingBox;
};
export type CapabilitiesServices = "WMS" | "WFS" | "CSW";

export class CapabilitiesUtil {
  static getBBox(bbox: TBoundingBox): [TTuple, TTuple] {
    return [
      [+bbox.maxy, +bbox.maxx],
      [+bbox.miny, +bbox.minx],
    ];
  }

  static WMS(layers: TXmlParse["WMS"]) {
    return layers["WMS_Capabilities"].Capability.Layer.Layer.map((layer) => ({
      typeName: layer.Name,
      title: layer.Title,
      abstract: layer.Abstract,
      // bbox: this.getBBox(layer.BoundingBox[0].$)
    }));
  }
  static WFS(layers: TXmlParse["WFS"]) {
    return layers["wfs:WFS_Capabilities"].FeatureTypeList.FeatureType.map(
      (layer) => ({
        typeName: layer.Name,
        title: layer.Title,
      })
    );
  }
  static CSW(layers: TXmlParse["CSW"]) {
    return layers["csw:GetRecordsResponse"]["csw:SearchResults"][
      "csw:Record"
    ].map((layer) => ({
      typeName: getIdentifier(layer?.['dc:identifier']),
      title: layer["dc:title"],
      serviceUrl: layer["dct:references"]["_"].split("?")[0].split("/csw")[0],
      url: layer["dct:references"]["_"].split("?")[0],
    }));
  }
}

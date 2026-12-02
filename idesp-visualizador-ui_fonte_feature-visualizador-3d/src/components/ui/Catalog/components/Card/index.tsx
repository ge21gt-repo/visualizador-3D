import { Spin, Tooltip } from "antd";
import { useMemo, useState } from "react";
import "../../style.css";
import { useMapContextActions } from "../../../../../store/mapContextStore";
import { useCatalogS } from "../../../../../store/catalogStore";
import { useFormContext } from "react-hook-form";
import { PainelService } from "../../../../layer-painel/hook";
import { ContextMapService } from "../../../../../service/context-map";
import { useLayer } from "../../../../layer-painel/components/folder/hook";
import { getLayerName } from "../../../../layer-painel/components/folder/item-properties";
import { CatalogInfoBtn, getCatalogInfoUrl } from "../CatalogInfoBtn";
import { CatalogAddMapBtn } from "../CatalogAddMapBtn";
import { uriBuilder } from "../../../../../utils/cn";
import { PROXY_URL, isIdespUrl } from "../../../../../service/api";
import { useKc } from "../../../../../service/auth/useKc";

type CardProps = {
  metadata: any;
  title: string;
  description: string;
};

export function Text({
  children,
  qtdShow = 30,
  ...rest
}: {
  children: string;
  qtdShow?: number;
} & React.HTMLAttributes<HTMLParagraphElement>) {
  const qtdCaracteres = children?.length;
  const isSmall = qtdCaracteres > qtdShow;

  const text = isSmall ? `${children?.substring(0, qtdShow)}...` : children;

  return (
    <Tooltip title={children} placement="left">
      <p {...rest}>{text}</p>
    </Tooltip>
  );
}

export function getIdentifier(identifier: any) {
  if (typeof identifier === "object") {
    return identifier?.["#text"] ?? "";
  }
  return identifier;
}

export const Card: React.FC<CardProps> = ({ title, description, metadata }) => {
  const [loading, setLoading] = useState(false);
  const { setLayers } = useMapContextActions();
  const catalog = useCatalogS();

  const form = useFormContext();
  const catalogActive = catalog.filter((item) => item.active)[0];

  const urlCatalog = getCatalogInfoUrl(metadata, catalogActive);
  const service =
    catalogActive.type === "csw"
      ? {
          ...catalogActive,
          csw: {
            ...catalogActive,
            id: getIdentifier(metadata?.["dc:identifier"]),
            urlCatalog
          },
          type: "ows",
          layerName: ContextMapService.removeBugChars(
            ContextMapService.getURIsByProtocols(metadata)?.["$name"] ?? ""
          ),
          url: ContextMapService.getCapabilitiesLink_1_3_0(metadata)
        }
      : catalogActive.type === "drawer-ge-wfs" ? 
        {
          ...catalogActive,
          id: metadata?.id,
          url: catalogActive.url,
          type: catalogActive.type,
        } : {
          ...catalogActive,
          id: getIdentifier(metadata?.["dc:identifier"]) ?? metadata?.id,
          url: uriBuilder(
            ContextMapService.getGetMapUrl(
              metadata.getMap ?? catalogActive.url,
              getLayerName(metadata)
            ),
            {
              service: "WMS",
              request: "GetCapabilities",
              version: "1.3.0"
            }
          ),
          layerName: getLayerName(metadata),
          type: catalogActive.type
        };

  const { data } = useLayer(service);
  // if (isLoading) return null;
  const getMapUrl = useMemo(() => data?.getMap ?? "", [data]);
  const bboxLowerCorner = metadata?.["ows:BoundingBox"]?.["ows:LowerCorner"]
    ?.split(" ")
    ?.reverse() ?? [
    metadata?.["EX_GeographicBoundingBox"]?.["westBoundLongitude"],
    metadata?.["EX_GeographicBoundingBox"]?.["southBoundLatitude"]
  ];
  const bboxUpperCorner = metadata?.["ows:BoundingBox"]?.["ows:UpperCorner"]
    ?.split(" ")
    ?.reverse() ?? [
    metadata?.["EX_GeographicBoundingBox"]?.["eastBoundLongitude"],
    metadata?.["EX_GeographicBoundingBox"]?.["northBoundLatitude"]
  ];
  const bbox =
    bboxLowerCorner && bboxUpperCorner
      ? [...bboxLowerCorner, ...bboxUpperCorner].join(",")
      : null;

  const { getToken } = useKc();
  const token = getToken();

  function getThumbnailOws() {
    if (catalogActive.type === "drawer-ge-wfs") return "SIMM";
    if (!getMapUrl || !bbox) return "";
    const layerName = String(
      data?.catalog?.["dc:URI"]?.[0]?.["$name"] ??
        getLayerName(metadata) ??
        getLayerName(data)
    )
      .replace(/&#xA;/g, "")
      .trim();
    const Authorization =
      token && isIdespUrl(getMapUrl) ? `Bearer ${token}` : "";

    return (
      PROXY_URL +
      uriBuilder(getMapUrl, {
        request: "GetMap",
        layers: layerName,
        styles: "",
        format: "image/png",
        transparent: "true",
        version: "1.1.1",
        layer: layerName,
        width: "256",
        height: "256",
        srs: "EPSG:4326",
        bbox, Authorization
      })
    );
  }

  const thumbnail = getThumbnailOws();

  const handleAddToMap = async () => {
    if (form.getValues("sideBar.withoutLateral")) {
      new PainelService({ form }).addNewLayerResetFolder(service, metadata);
    } else new PainelService({ form }).addNewLayer(service);

    if (!Array.isArray(metadata["dc:URI"])) return null;
    setLoading(true);

    const layer = metadata["dc:URI"]?.find((uri: any) =>
      uri["$protocol"]?.includes("get-map")
    );

    if (!layer) {
      setLoading(false);
      return;
    }
    const url = layer["#text"]?.includes("ows")
      ? layer["#text"]?.split("/ows")[0] + "/wms"
      : layer["#text"];

    setLayers([
      {
        url,
        typeName: layer["$name"],
        title: metadata["dc:title"],
        abstract: "",
        bbox: [
          [0, 0],
          [0, 0]
        ],
        visibility: true
      }
    ]);
    setLoading(false);
  };

  return (
    <div className="flex w-full flex-col gap-2">
      <Text className="mb-2 text-left text-base font-semibold text-Neutral-600">
        {getIdentifier(title)}
      </Text>
      <div className="flex gap-3 w-full">
        <div className="flex w-1/3 items-center justify-center">
          {loading ? (
            <Spin />
          ) : (
            <img src={thumbnail ?? ""} alt="" className="w-1/3" />
          )}
        </div>
        <div className="flex w-2/3 flex-col">
          <Text
            qtdShow={80}
            className="min-h-[4.4rem] text-sm text-Neutral-600"
          >
            {getIdentifier(description)}
          </Text>
          <div className="flex gap-1">
            <CatalogAddMapBtn
              loading={loading}
              handleAddToMap={handleAddToMap}
              url={thumbnail}
            />
            <CatalogInfoBtn url={urlCatalog} />
          </div>
        </div>
      </div>
      <hr style={{ border: "2px solid #f0f0f0" }} />
    </div>
  );
};

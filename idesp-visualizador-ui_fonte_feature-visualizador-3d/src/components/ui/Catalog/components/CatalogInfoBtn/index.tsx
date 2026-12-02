import { PropsWithChildren } from "react";
import { InfoCircleOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { getIdentifier } from "../Card";
import { uriBuilder } from "../../../../../utils/cn";
import { getLayerName } from "../../../../layer-painel/components/folder/item-properties";

interface CatalogInfoBtnProps {
  url?: string | null;
}

function boundingBox(bbox: any) {
  return `${bbox["ows:LowerCorner"][0]},${bbox["ows:LowerCorner"][1]},${bbox["ows:UpperCorner"][0]},${bbox["ows:UpperCorner"][1]}`;
}

function exBoundingBox(bbox: any) {
  return `${bbox["westBoundLongitude"]},${bbox["southBoundLatitude"]},${bbox["eastBoundLongitude"]},${bbox["northBoundLatitude"]}`;
}

function getBounds(metadata: any) {
  const bounding = metadata?.["ows:BoundingBox"];
  if (bounding) return boundingBox(bounding);

  const exBounding = metadata?.["EX_GeographicBoundingBox"];
  if (exBounding) return exBoundingBox(exBounding);

  return null;
}

export function getCatalogInfoUrl(props: any, catalogActive: any) {
  if (catalogActive.type === "ows")
    return uriBuilder(props.getMap, {
      request: "GetMap",
      layers: getLayerName(props),
      format: "application/openlayers",
      version: "1.1.1",
      layer: getLayerName(props),
      width: String(window.innerWidth - 50),
      height: String(window.innerHeight - 80),
      srs: "EPSG:4326",
      bbox: getBounds(props)
    });
  if (catalogActive.type === "csw")
    return (
      catalogActive.url.split("csw")[0] +
      "catalog.search#/metadata/" +
      getIdentifier(props?.["dc:identifier"])
    );
}

export function CatalogInfoBtn({
  url
}: PropsWithChildren<CatalogInfoBtnProps>) {
  if (!url) return null;

  return (
    <Button
      size="small"
      className="cardBtn flex items-center text-sm text-Secondary-700"
    >
      <a target="_blank" href={url}>
        <InfoCircleOutlined /> Info
      </a>
    </Button>
  );
}

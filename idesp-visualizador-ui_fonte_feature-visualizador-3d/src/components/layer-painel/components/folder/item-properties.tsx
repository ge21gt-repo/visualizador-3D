import { lazy, Suspense, useMemo, useState } from "react";
import { Image, Slider, Button } from "antd";
import { ExpandOutlined } from "@ant-design/icons";
import { uriBuilder } from "../../../../utils/cn";
import { ContextMapService } from "../../../../service/context-map";
import { useFormContext } from "react-hook-form";
import { useModal } from "../modal/modal-context";
const ReactJson = lazy(() => import("react-json-view"));
import moment from "moment";
import { PROXY_URL, isIdespUrl } from "../../../../service/api";
import { useKc } from "../../../../service/auth/useKc";

const legendOptions =
  "forceLabels:on;fontAntiAliasing:true;countMatched:true;hideEmptyRules:true;";

export function getLayerName(record: any) {
  const layerName = record?.["Layer"]?.["Name"] ?? record?.["Name"];
  if (layerName !== undefined) return layerName;

  return ContextMapService.getGetMapService(record?.catalog ?? record)?.$name;
}

type TimeOpt = {
  day: string;
  month: string;
  year: string;
  hour: string;
  minute: string;
  second: string;
  current: moment.Moment;
};

type TimelineOptions = {
  start: TimeOpt;
  end: TimeOpt;
  config: {
    range: boolean;
    unit: string;
    useGuide: boolean;
  };
};

export function getTimeOfTimeline(opts: TimelineOptions) {
  if (!opts?.start?.current) return;

  const { start } = opts;

  const startStr = start?.current?.format?.("YYYY-MM-DDTHH:mm:ss[Z]");
  if (!opts?.config?.range) return startStr;

  const { end } = opts;

  const endStr = end
    ? end.current.format("YYYY-MM-DDTHH:mm:ss[Z]")
    : moment().format("YYYY-MM-DDTHH:mm:ss[Z]");

  return `${startStr}/${endStr}`;
}

export function getOwsLegenda({ service, record, options }: any, bbox: any) {
  try {
    if (!record || !service) return;
    if (typeof record?.getMap != typeof "") return;

    let [baseUrl, trash] = record.getMap.split("/wms");
    if (!trash) baseUrl = record.getMap.split("/ows")[0];

    if (service.type === "csw" && !record.getMap)
      baseUrl = ContextMapService.getGetMapLink(record?.catalog);

    const style = options?.styles;
    const time = getTimeOfTimeline(options?.timeline);

    const { getToken } = useKc();
    const token = getToken();

    const Authorization =
      token && isIdespUrl(`${baseUrl}/wms`) ? `Bearer ${token}` : "";

    return PROXY_URL + uriBuilder(`${baseUrl}/wms`, {
      layer: getLayerName(record),
      request: "GetLegendGraphic",
      version: "2.0.0",
      format: "image/png",
      width: "20",
      height: "20",
      ...(time && { time }),
      srcheight: "864",
      srcwidth: "1536",
      bbox,
      ...(options?.time && { time: options?.time }),
      ...(style && { style }),
      legend_options: legendOptions, Authorization
    });
  } catch (e) {
    console.error(e);
  }
}

export function getOwsGetMap({ service, record }: any) {
  if (service.type === "annotations" || service.type === "dialogs")
    return service.url;
  // "3d" (edificações extrudadas no Cesium) não depende de GetCapabilities
  // nem de nenhum "record" — o Cesium3DBuildingsLayer só precisa do
  // service.url (o GeoJSON já pronto de api/upload/layer3d/{id}). Sem esse
  // early-return, RenderLayer nunca chega a montar o componente.
  if (service.type === "3d") return service.url;
  // "xyz" (tiles z/x/y prontos, como a ortofoto COG pelo TiTiler): mesmo caso.
  if (service.type === "xyz") return service.url;
  if (!record || !service) return;

  if (service.type === "drawer-ge-wfs")
    return service.url + "/" + service.id + "/geometry";

  if (typeof record?.getMap != typeof "") return;

  let [baseUrl, trash] = record.getMap.split("/wms");
  if (!trash) baseUrl = record.getMap.split("/ows")[0];

  return uriBuilder(`${baseUrl}/wms`, {
    layer: record?.["Layer"]?.["Name"],
    request: "GetMap",
    format: "image/png"
  });
}

function getLegenda(props: any, bbox: any) {
  return getOwsLegenda(props, null);
}

export function WfsItemProperties({ record }: any) {
  return (
    <div className="flex w-full flex-col items-start justify-between gap-2 ps-4">
      <div className="flex w-full items-center gap-2 pe-4 text-Primary-700">
        <Suspense fallback={null}>
        <ReactJson
          src={record}
          name="record"
          collapsed={1}
          enableClipboard={false}
        />
        </Suspense>
      </div>
    </div>
  );
}

export function ItemProperties(props: any) {
  const form = useFormContext();
  const { openModal } = useModal();

  const url = useMemo(
    () => getLegenda(props, null),
    [props]
  );

  const value = form.watch(props.id + ".options.opacity");

  const changeOpacity = (value: number) => {
    form.setValue(props.id + ".options.opacity", value);
  };

  const openLegendModal = () => {
    const modalId = `legend-${props.id}-${Date.now()}`;
    const layerTitle = getLayerTitle();

    openModal(modalId, 'legend', {
      imageUrl: url,
      title: `Legenda: ${layerTitle}`
    });
  };

  const getLayerTitle = () => {
    return props?.record?.["dc:title"] ||
      props?.record?.["Layer"]?.["Title"] ||
      props?.record?.["Title"] ||
      props?.record?.["name"] ||
      props?.record?.["title"] ||
      "Legenda da Camada";
  };

  if (!url) {
    return (
      <div className="flex w-full flex-col items-start justify-between gap-2 ps-4">
        <p className="text-gray-500">Legenda não disponível para esta camada</p>
        <div className="flex w-full items-center gap-2 pe-4 text-Primary-700">
          {value?.toFixed(0)}%
          <Slider
            defaultValue={value}
            max={100}
            step={1}
            tooltip={{ open: false }}
            className="w-full"
            onChange={changeOpacity}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-start justify-between gap-2 ps-4">
      <div className="relative group">
        <Image
          src={url}
          className="h-full max-h-32 cursor-pointer"
          alt="Legenda camada"
          preview={false}
          onClick={openLegendModal}
        />
        <div
          className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center cursor-pointer"
          onClick={openLegendModal}
        >
          <Button
            type="primary"
            shape="circle"
            icon={<ExpandOutlined />}
            size="large"
          />
        </div>
      </div>

      <div className="flex w-full items-center gap-2 pe-4 text-Primary-700">
        {value?.toFixed(0)}%
        <Slider
          defaultValue={value}
          max={100}
          step={1}
          tooltip={{ open: false }}
          className="w-full"
          onChange={changeOpacity}
        />
      </div>
    </div>
  );
}
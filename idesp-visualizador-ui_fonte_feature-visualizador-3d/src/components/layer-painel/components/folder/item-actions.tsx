import { Tooltip } from "antd";
import {
  BiBookmark,
  BiCloudDownload,
  BiInfoCircle,
  BiLink,
  BiShare,
  BiTrash,
} from "react-icons/bi";

import { VscSymbolColor } from "react-icons/vsc";

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "../../../ui/hovercard";
import { Button } from "../../../ui/button";
import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { cn } from "../../../../utils/cn";

function getCswShareUrl(service: any) {
  return (
    service.url.replace("/csw", "") + "/catalog.search#/metadata/" + service.id
  );
}

function getOwsShareUrl(service: any, rest: any) {
  console.log({ rest });
  ("https://redezee.datageo.ambiente.sp.gov.br/geoserver-pmpr/apiai/wms?service=WMS&version=1.1.0&request=GetMap&layers=apiai%3Aapp_apiai&bbox=82199.45464793989%2C7275307.287186468%2C145941.07839854032%2C7312554.792220275&width=768&height=448&srs=EPSG%3A31983&format=application/openlayers");
  return service.url;
}

function getShareUrl({ service, ...rest }: any) {
  if (service.type === "ows") return getOwsShareUrl(service, rest);
  if (service.type === "csw") return getCswShareUrl(service);
  return "";
}

export function ShareItem(props: any) {
  const COMPARTILHAR = "Compartilhar";
  const COPIADO = "Link Copiado";
  const [title, setTitle] = useState(COMPARTILHAR);
  const url = getShareUrl(props);

  const copy = () => {
    navigator.clipboard.writeText(url).then(() => {
      setTitle(COPIADO);
    });
    setTimeout(() => {
      setTitle(COMPARTILHAR);
    }, 2000);
  };

  return (
    <a onClick={copy} href={url} target="_blank" className="cursor-pointer">
      <Tooltip title={title} placement="top">
        <BiShare />
      </Tooltip>
    </a>
  );
}

function getDownloadLinks(items = []) {
  return items.filter((item) =>
    (item?.["$protocol"] as string)?.includes("http--download"),
  );
}

export function DownloadItem(props: any) {
  const items = getDownloadLinks(props?.record?.catalog?.["dc:URI"]);

  if (!items.length) return null;

  return (
    <HoverCard openDelay={0}>
      <HoverCardTrigger className="bg-transparent">
        <Tooltip title="Download" placement="top">
          <BiCloudDownload fontSize={18} />
        </Tooltip>
      </HoverCardTrigger>
      <HoverCardContent style={{ zIndex: 9999 }}>
        {items.map((i) => (
          <a href={i?.["#text"]}>
            <Button className="w-full" variant="secondary">
              {i?.["$description"]}
            </Button>
          </a>
        ))}
      </HoverCardContent>
    </HoverCard>
  );
}

export function LinkItem() {
  return (
    <Tooltip title="Link" placement="top">
      <BiLink />
    </Tooltip>
  );
}

export function BookmarkItem() {
  return (
    <Tooltip title="Favoritar" placement="top">
      <BiBookmark />
    </Tooltip>
  );
}

export function InfoItem(props: any) {
  const form = useFormContext();

  const latLng = form.watch("identify.latLng");
  const isIdentify = props?.options?.identify;
  console.log({ props, latLng });

  const latLngTitle = latLng ? (
    <>
      <p>Lat: {latLng.lat.toFixed(4)}</p>
      <p>Long: {latLng.lng.toFixed(4)}</p>
    </>
  ) : (
    ""
  );

  const title = (
    <>
      <p>{isIdentify ? "Desabilitar" : "Habilitar"} pesquisa identify</p>
      <p>{latLngTitle}</p>
    </>
  );

  const handleIdentify = () => {
    form.setValue(
      props.id + "." + props.index + ".options.identify",
      !props?.options?.identify,
    );
  };

  return (
    <Tooltip title={title} placement="top">
      <div
        onClick={handleIdentify}
        className={cn(
          "cursor-pointer rounded-md p-2",
          isIdentify
            ? "bg-Primary-100 hover:bg-Primary-600 hover:text-Primary-50"
            : "hover:bg-Primary-50",
        )}
      >
        <BiInfoCircle />
      </div>
    </Tooltip>
  );
}

export function TrashItem(props: any) {
  const form = useFormContext();
  const removeLayer = () => {
    const items = form
      .getValues(props.id)
      .filter((_: any, i: any) => i != props.index);
    form.setValue(props.id, items);
  };
  return (
    <div role="button" onClick={removeLayer} className="p-2">
      <Tooltip title="Remover" placement="top">
        <BiTrash />
      </Tooltip>
    </div>
  );
}

export function StyleEditorItem() {
  return (
    <Tooltip title="Estilo" placement="top">
      <VscSymbolColor />
    </Tooltip>
  );
}
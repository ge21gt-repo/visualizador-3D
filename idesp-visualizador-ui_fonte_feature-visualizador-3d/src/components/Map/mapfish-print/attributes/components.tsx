/* eslint-disable @typescript-eslint/no-explicit-any */
import { Controller, useFormContext } from "react-hook-form";
import { Input } from "../../../ui/input";
import { Checkbox } from "../../../ui/checkbox";
import { Label } from "../../../ui/label";
import { ContextMapService } from "../../../../service/context-map";
import {
  getLayerName,
  getOwsLegenda
} from "../../../layer-painel/components/folder/item-properties";
import { capitalize } from "../../../../utils/jsonUtil";
import { getTitle } from "../../../layer-painel/components/folder/folder-item";
import { KeycloakService } from "../../../../service/auth/useKc";

export function defaultGetter(
  attr: { name: string },
  getter: (name: string) => string | undefined
) {
  return getter(`mapfish.${attr.name}`);
}

const translate = {
  title: "Título",
  subtitle: "Subtítulo",
  author: "Autor"
};

function MapfishInput({
  attr,
  type = "text"
}: {
  attr: { name: string; type: string };
  type?: string;
}) {
  const form = useFormContext();

  return (
    <Input
      label={capitalize(
        translate?.[attr.name as keyof typeof translate] ?? attr.name
      )}
      {...form.register(`mapfish.${attr.name}`, { required: true })}
      className="h-8"
      type={type}
    />
  );
}

function Integer(attr: { name: string; type: string }) {
  return <MapfishInput attr={attr} type="number" />;
}
Integer.getValue = defaultGetter;

function Double(attr: { name: string; type: string }) {
  return <MapfishInput attr={attr} type="number" />;
}
Double.getValue = defaultGetter;

function String(attr: { name: string; type: string }) {
  return <MapfishInput attr={attr} />;
}
String.getValue = defaultGetter;

function StringList(attr: { name: string; type: string }) {
  return <MapfishInput attr={attr} />;
}
StringList.getValue = function (
  attr: { name: string },
  getter: (name: string) => string | undefined
) {
  return getter(`mapfish.${attr.name}`)?.split?.(",") ?? [];
};

function LegendAttributeValue(attr: { name: string; type: string }) {
  const form = useFormContext();
  return (
    <div className="flex gap-2">
      <Controller
        name={`mapfish.${attr.name}`}
        control={form.control}
        render={({ field: { value } }) => (
          <Checkbox
            checked={value}
            onCheckedChange={(e: boolean) =>
              form.setValue(`mapfish.${attr.name}`, e)
            }
          />
        )}
      />
      <Label>Deseja incluir legenda?</Label>
    </div>
  );
}
LegendAttributeValue.getValue = async function (
  attr: { name: string },
  getter: (name: string) => any[]
) {
  const withLegend = getter("mapfish.legend");
  const layers = withLegend ? (await getLayers(getter)) ?? [] : [];

  return {
    name: "",
    classes: layers.map((l) => ({
      name: l.customParams.title,
      icons: [l.customParams.legendUrl]
    }))
  };
};

function ScalebarAttributeValues(attr: { name: string; type: string }) {
  return null;
}
ScalebarAttributeValues.getValue = defaultGetter;

function DataSourceAttributeValue(attr: { name: string; type: string }) {
  return null;
}
DataSourceAttributeValue.getValue = function (
  attr: { name: string },
  getter: (name: string) => string | undefined
) {
  return [
    {
      title: "Feature 1",
      table: {
        columns: ["id", "name", "icon"],
        data: [
          [1, "blah", "icon_pan"],
          [2, "blip", "icon_zoomin"]
        ]
      }
    }
  ];
};

function TableAttributeValue(attr: { name: string; type: string }) {
  return null;
}
TableAttributeValue.getValue = function (
  attr: { name: string },
  getter: (name: string) => string | undefined
) {
  return {
    columns: ["id", "name", "icon"],
    data: [
      [1, "blah", "icon_pan"],
      [2, "blip", "icon_zoomin"]
    ]
  };
};

function MapAttributeValues(attr: { name: string; type: string }) {
  return null;
}

export function factoryPxT0mm() {
  let heightRef = document.createElement("div");
  heightRef.style.display = "none";
  heightRef.style.height = "1mm";
  heightRef.id = "heightRef";
  document.body.appendChild(heightRef);

  heightRef = document.getElementById("heightRef") as HTMLDivElement;
  const pxPermm = parseInt(
    getComputedStyle(document.querySelector("#heightRef")!).height
  );

  (heightRef as any).parentNode.removeChild(heightRef);

  return function pxTOmm(px: number) {
    return px / pxPermm;
  };
}

export const getPxT0mm = factoryPxT0mm();

export function getScale(map: L.Map) {
  const CenterOfMap = map.getSize().y / 2;

  const RealWorlMetersPer100Pixels = map.distance(
    map.containerPointToLatLng([0, CenterOfMap]),
    map.containerPointToLatLng([100, CenterOfMap])
  );

  const ScreenMetersPer100Pixels = getPxT0mm(100) / 1000;

  const scaleFactor = RealWorlMetersPer100Pixels / ScreenMetersPer100Pixels;

  return Math.round(scaleFactor);
}

const getLayers = async (
  getter: (name: string) => any[],
  kc: KeycloakService
) => {
  const mappedLayers = (getter("mapfish.map-layers") || [])
    .map((f) => f.layers)
    .flat()
    .filter((f) => f.options.visible);

  const services = (
    await Promise.allSettled(
      mappedLayers
        .map((f) => f.service)
        .filter((s) => ["ows", "csw"].includes(s.type))
        .map((s) => ContextMapService.getService(s, kc))
    )
  )
    .map((f: any) => f.value)
    .filter(Boolean);

  const layers = services
    .map((f, i) => {
      return {
        baseURL: f.getMap,
        type: "WMS",
        layers: [getLayerName(f)],
        imageFormat: "image/png",
        customParams: {
          opacity: mappedLayers[i].options.opacity / 100,
          TRANSPARENT: "true",
          EXCEPTIONS: "INIMAGE",
          legendUrl: getOwsLegenda(
            { service: mappedLayers[i].service, record: f },
            null
          ),
          title: getTitle(f)
        }
      };
    })
    .filter((l) => l.baseURL);
  return layers;
};

function makeBaseMap(base, def) {
  if (window.String(base.type).toLowerCase() === "tms") {
    return {
      baseURL: base.url.replace('{z}/{x}/{y}.png', '').replace('{s}', 'a'),
      type: "OSM",
      imageExtension: "png"
    };
  }

  if (base.type) {
    return null;
  }

  return def;
}

MapAttributeValues.getValue = async function (
  attr: { name: string },
  getter: (name: string) => any[],
  kc: KeycloakService
) {
  const bbox = getter("mapfish.map-bbox");
  const baseMap = getter("mapfish.map-base");

  const dpi = Number(getter("mapfish.app-dpi"));
  const projection = getter("mapfish.map-crs") as unknown as string;
  const layers = await getLayers(getter, kc);

  return {
    map: {
      dpi,
      bbox,
      layers: [
        {
          font: {
            name: [
              "Liberation Sans",
              "Helvetica",
              "Nimbus Sans L",
              "Liberation Sans",
              "FreeSans",
              "Sans-serif"
            ],
            size: 6
          },
          labelProjection: "EPSG:31983",
          gridType: "lines",
          labelColor: "black",
          numberOfLines: [5, 4],
          valueFormat: "###,##0",
          formatGroupingSeparator: ".",
          unitFormat: "",
          renderAsSvg: true,
          type: "grid"
        }
      ]
        .concat(layers)
        .concat([
          makeBaseMap(baseMap, {
            baseURL: "https://a.tile.openstreetmap.org/",
            type: "OSM",
            imageExtension: "png"
          })
        ]).filter(Boolean),
      rotation: 0,

      projection,
    }
  };
};

export default {
  String,
  "String[]": StringList,
  Integer,
  Double,
  LegendAttributeValue,
  ScalebarAttributeValues,
  DataSourceAttributeValue,
  TableAttributeValue,
  MapAttributeValues
};

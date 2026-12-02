import { Drawer, message, Tooltip } from "antd";
import { LucideWaypoints } from "lucide-react";
import { useMap, Polyline } from "react-leaflet";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { getGeomLeaflet } from "../../../../utils/obj";
import { Button } from "../../button";
import "leaflet.heightgraph";
import "leaflet.heightgraph/dist/L.Control.Heightgraph.min.css";
import { create } from "zustand";
import { BsBack, BsGear, BsSkipBackward } from "react-icons/bs";
import { IoSaveOutline } from "react-icons/io5";
import { useQuery } from "@tanstack/react-query";
import { proxyClient } from "../../../../service/api";
import { get, useFormContext } from "react-hook-form";
import { ContextMapService } from "../../../../service/context-map";
import { Input } from "../../input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "../../select";
import { Label } from "../../label";

const useLongitudinalProfile = create((set) => ({
  open: false,
  setOpen: (open: boolean) => set({ open })
}));

export const LongitugionalProfile = () => {
  const { open, setOpen } = useLongitudinalProfile();

  return (
    <Tooltip title="Perfil Longitudinal" placement="right">
      <button
        className="mb-2 flex justify-center rounded-md border-none bg-[#E9E6DD] p-1 outline-none hover:bg-[#DCD8CB]"
        onClick={() => setOpen(!open)}
      >
        <FaChartLine size={20} color="gray" />
      </button>
    </Tooltip>
  );
};

import zod from "zod";
import { booleanWithin, distance } from "@turf/turf";
import { FaChartLine } from "react-icons/fa6";

export const longitudionalSchema = zod.object({
  wcsUrl: zod.string().url("URL inválido"),
  layer: zod.string({
    message: "Selecione uma camada"
  }),
  interpolation: zod
    .number()
    .min(1, "Interpolação mínima é 1 ponto")
    .default(10)
});

async function getLongitudinalProfile(
  geometry: GeoJSON.LineString,
  layerName: string,
  url: string,
  interpolation = 10
) {
  const dist =
    parseInt(
      (distance(
        geometry.coordinates[0],
        geometry.coordinates[geometry.coordinates.length - 1],
        { units: "meters" }
      ) / interpolation) as any
    ) || 1;

  const { data } = await proxyClient.post(
    url,
    `<?xml version="1.0" encoding="UTF-8"?>
<wps:Execute version="1.0.0" service="WPS" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns="http://www.opengis.net/wps/1.0.0" xmlns:wfs="http://www.opengis.net/wfs" xmlns:wps="http://www.opengis.net/wps/1.0.0" xmlns:ows="http://www.opengis.net/ows/1.1" xmlns:gml="http://www.opengis.net/gml" xmlns:ogc="http://www.opengis.net/ogc" xmlns:wcs="http://www.opengis.net/wcs/1.1.1" xmlns:xlink="http://www.w3.org/1999/xlink" xsi:schemaLocation="http://www.opengis.net/wps/1.0.0 http://schemas.opengis.net/wps/1.0.0/wpsAll.xsd">
    <ows:Identifier>gs:LongitudinalProfile</ows:Identifier>
    <wps:DataInputs>
        <wps:Input>
            <ows:Identifier>layerName</ows:Identifier>
            <wps:Data>
                <wps:LiteralData>${layerName}</wps:LiteralData>
            </wps:Data>
        </wps:Input>
        <wps:Input>
            <ows:Identifier>geometry</ows:Identifier>
            <wps:Data>
                <wps:ComplexData mimeType="application/json">
                    <![CDATA[${JSON.stringify(geometry)}]]>
                </wps:ComplexData>
            </wps:Data>
        </wps:Input>
        <wps:Input>
            <ows:Identifier>distance</ows:Identifier>
            <wps:Data>
                <wps:LiteralData>${dist}</wps:LiteralData>
            </wps:Data>
        </wps:Input>
        <wps:Input>
            <ows:Identifier>targetProjection</ows:Identifier>
            <wps:Data>
                <wps:LiteralData>EPSG:4326</wps:LiteralData>
            </wps:Data>
        </wps:Input>
       
    </wps:DataInputs>
    <wps:ResponseForm>
        <wps:RawDataOutput mimeType="application/json">
            <ows:Identifier>result</ows:Identifier>
        </wps:RawDataOutput>
    </wps:ResponseForm>
</wps:Execute>`,
    {
      headers: {
        "Content-Type": "application/xml",
        Accept: "application/json"
      }
    }
  );
  return data;
}

type AltimetryMode = {
  altimetryMode: boolean;
  setAltimetryMode: (altimetryMode: boolean) => void;
};

export const useAltimetryMode = create<AltimetryMode>((set) => ({
  altimetryMode: false,
  setAltimetryMode: (altimetryMode: boolean) => set({ altimetryMode })  
}))

export function ModalLongitugionalProfile() {
  const form = useFormContext();
  const wcsUrl = form.watch("longitudinal-profile.wcsUrl") as string;
  const geoJson = form.watch("longitudinal-profile.geojson") as string;

  const { open, setOpen } = useLongitudinalProfile();
  const [configMode, setConfigMode] = useState(!wcsUrl);
  const map = useMap();
  const [line, setLine] = useState<GeoJSON.Feature<GeoJSON.LineString> | null>(
    null
  );
  const graphRef = useRef<HTMLDivElement>(null);

  const hg = useMemo(
    () =>
      L.control.heightgraph({
        width: 450,
        height: 400,
        expandControls: false,
        graphStyle: {
          opacity: 0.8,
          "fill-opacity": 0.5,
          "stroke-width": "2px"
        },
        translation: {
          distance: "Distância do ponto inicial",
          elevation: "Elevação",
          segment_length: "Comprimento do segmento",
          type: "Tipo",
          legend: "Legenda"
        },
        highlightStyle: {
          color: "purple"
        }
      }),
    []
  );

  const anyToLineString = (layer: any) => {
    if (layer.geometry.type === "LineString") return layer.geometry.coordinates;

    if (layer.geometry.type === "MultiLineString") {
      return layer.geometry.coordinates[0];
    }

    if (layer.geometry.type === "Polygon") {
      return layer.geometry.coordinates[0].slice(0, -1);
    }

    if (layer.geometry.type === "MultiPolygon") {
      return layer.geometry.coordinates[0][0].slice(0, -1);
    }

    return layer.geometry.coordinates;
  };

  const { data: layersProfile } = useQuery({
    queryKey: ["longitudinal-profile", wcsUrl],
    enabled: !!wcsUrl,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
    refetchInterval: false,
    retry: false,
    queryFn: async () => {
      const { data: wpsService } = await proxyClient.get(
        wcsUrl.replace("service=WCS", "service=WPS")
      );

      if (!wpsService.includes("gs:LongitudinalProfile")) {
        message.error(
          "Necessário que o servidor possua o plugin LongitudinalProfile"
        );
        setTimeout(() => {
          window.open(
            "https://docs.geoserver.org/main/en/user/community/wps-longitudinal-profile/index.html"
          );
        }, 3000);
        return;
      }

      const { data } = await proxyClient.get(wcsUrl);
      const capabilities = await ContextMapService.parseXml(data);
      return get(
        capabilities,
        "wcs:Capabilities.wcs:Contents.wcs:CoverageSummary"
      );
    }
  });

  const limiteArea = useMemo(() => {
    const polygon = layersProfile?.find(
      (layer) =>
        get(layer, "wcs:CoverageId")?.split("__")?.[1] ===
        form.watch("longitudinal-profile.layer")
    );
    if (!polygon) return null;
    const boundingBox = get(polygon, "ows:WGS84BoundingBox") as GeoJSON.Polygon;
    const lowerCorner = get(boundingBox, "ows:LowerCorner") as string;
    const upperCorner = get(boundingBox, "ows:UpperCorner") as string;
    const area = `${lowerCorner} ${upperCorner}`;
    const coordinates = area
      ?.split(",")
      .map((coord) => coord.trim()) // Caso haja múltiplas áreas separadas por vírgulas
      .map((coord) => {
        const [miny, minx, maxy, maxx] = coord.split(" ").map(parseFloat);
        return [
          [minx, miny], // Bottom Left
          [maxx, miny], // Bottom Right
          [maxx, maxy], // Top Right
          [minx, maxy], // Top Left
          [minx, miny] // Fechar o polígono
        ];
      });

    return L.polygon(coordinates as any, {
      color: "red",
      fillOpacity: 0.1,
      weight: 1,
      opacity: 0.5
    });
  }, [form, layersProfile]);

  const makeGraph = useCallback(
    async (layer: any, editing: any, container: any) => {
      const config = form.getValues("longitudinal-profile");
      form.setValue("longitudinal-profile.geojson", null);

      const multiToOne =
        layer.geometry.type.includes("Multi") ||
        layer.geometry.type !== "LineString"
          ? {
              geometry: {
                type: "LineString",
                coordinates: anyToLineString(layer)
              },
              properties: {
                ...layer.properties,

              },
              type: layer.type
            }
          : layer;

      if (!limiteArea) {
        message.error("Selecione uma camada para criar o perfil longitudinal.");
        return;
      }

      const isInside = booleanWithin(multiToOne, limiteArea.toGeoJSON());
      if (!isInside) {
        message.error("A linha deve estar dentro da área delimitada.");
        limiteArea.addTo(map as L.DrawMap);
        map.fitBounds(limiteArea.getBounds(), { padding: [20, 20] });
        setTimeout(() => {
          map.removeLayer(limiteArea);
        }, 2000);
        return;
      }
      const data = await getLongitudinalProfile(
        multiToOne.geometry,
        config.layer,
        config.wcsUrl,
        config.interpolation
      );

      if (String(data).includes("ows:ExceptionText")) {
        const error = ContextMapService.parseXml(data);

        message.error(
          get(error, "ows:ExceptionReport.ows:Exception.ows:ExceptionText")
        );
        return;
      }

      layer.geometry.coordinates = data.profile.map((prof) => [
        prof.x,
        prof.y,
        prof.altitude
      ]);

      layer.geometry.type = "LineString";

      const FeatureCollections = [
        {
          type: "FeatureCollection",
          features: [layer],
          properties: {
            Creator: "GE21",
            records: 2,
            summary: "Altimetria",
          }
        }
      ];

      hg.addTo(map as L.DrawMap);

      const graphContainer = hg._container;

      if (container && graphContainer) {
        container.appendChild(graphContainer);
      }

      hg.addData(FeatureCollections);
      setLine(layer);
      editing?.disable?.();
    },
    [form, hg, limiteArea, map]
  );

  useEffect(() => {
    if (geoJson) {
      setOpen(true);
      setConfigMode(false);
      setTimeout(() => {
        makeGraph(geoJson as any, null, graphRef.current);
      }, 1000);
      form.setValue("longitudinal-profile.geojson", null);
    }
  }, [form, geoJson, hg, makeGraph, map, open, setOpen]);

  const updateLine = useCallback(
    (polyline: any) => async (e: any) => {
      map.removeControl(hg);

      const layer = e.layer.toGeoJSON() as GeoJSON.Feature<GeoJSON.LineString>;
      e.layer.remove();

      await makeGraph(layer, polyline, graphRef.current);
      setAltimetryMode(false)
      map.off("draw:created");
    },
    [hg, makeGraph, map]
  );
  const { setAltimetryMode } = useAltimetryMode()
  const createLine = useCallback(() => {
    map.removeControl(hg);
    setLine(null);
    form.setValue("longitudinal-profile.geojson", null);
    setAltimetryMode(true)
    const polyline = new L.Draw.Polyline(map as L.DrawMap, {
      shapeOptions: {
        color: "#ff0000",
        weight: 4,
        opacity: 0.7
      }
    });
    polyline.enable();

    let validationInterval = null;

    map.on("draw:editstart", function (e) {
      validationInterval = setInterval(() => {
        drawnItems.eachLayer((layer) => {
          const geojson = layer.toGeoJSON();
          const limite = limiteArea.toGeoJSON();

          const isInside = turf.booleanWithin(geojson, limite);
          if (!isInside) {
            layer.setStyle({ color: "red" }); // feedback visual
          } else {
            layer.setStyle({ color: "#3388ff" }); // cor padrão
          }
        });
      }, 300); // checa a cada 300ms
    });

    map.on("draw:created", updateLine(polyline));

    return polyline;
  }, [form, hg, limiteArea, map, updateLine]);

  const polylineGeom = useMemo(() => {
    if (!line) return null;
    return line.geometry && getGeomLeaflet(line.geometry);
  }, [line]);

  return (
    <>
      {polylineGeom && <Polyline positions={polylineGeom} color="red" />}
      <Drawer
        placement="right"
        open={open}
        onClose={() => setOpen(false)}
        width={500}
        mask={false}
        title="Perfil Longitudinal"
      >
        <div className="flex w-full h-full flex-col gap-2 overflow-hidden rounded-lg p-2">
          {configMode ? (
            <>
              <div className="flex flex-col gap-4 h-full">
                <Label>WCS Capabilities (URL)</Label>
                <Input {...form.register("longitudinal-profile.wcsUrl")} />
                {layersProfile?.length && (
                  <>
                    <Label>Camada de Altimetria</Label>
                    <Select
                      value={form.watch("longitudinal-profile.layer")}
                      onValueChange={(layer) =>
                        form.setValue("longitudinal-profile.layer", layer)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent style={{ zIndex: 99999 }}>
                        <SelectGroup>
                          {layersProfile.map((layerProfile: any) => (
                            <SelectItem
                              value={
                                get(layerProfile, "wcs:CoverageId")?.split(
                                  "__"
                                )?.[1]
                              }
                            >
                              {get(layerProfile, "ows:Title") ??
                                get(layerProfile, "wcs:CoverageId")?.split(
                                  "__"
                                )?.[1]}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </>
                )}

                <Label>N° de pontos (Interpolação)</Label>
                <Input
                  type="number"
                  {...form.register("longitudinal-profile.interpolation", {
                    value: 10
                  })}
                />
              </div>
            </>
          ) : (
            <>
              <div ref={graphRef} className="h-full" />
            </>
          )}
          <div
            className="flex gap-4 flex-row sticky bottom-0 bg-background border-t border-dashed border-Secondary-600 pt-2"
            style={{ zIndex: 99999 }}
          >
            {!configMode && (
              <Tooltip title="Desenhar traçado" placement="topLeft">
                <Button onClick={createLine}>
                  <LucideWaypoints size={16} />
                </Button>
              </Tooltip>
            )}
            <Tooltip
              title={configMode ? "Salvar" : "Abrir Configurações"}
              placement="topLeft"
            >
              <Button
                onClick={() => {
                  try {
                    if (configMode) {
                      const config = form.getValues("longitudinal-profile");
                      longitudionalSchema.parse({
                        ...config,
                        interpolation: Number(config.interpolation)
                      });
                    }
                    setConfigMode(!configMode);
                  } catch (error) {
                    error?.issues?.forEach?.((issue) => {
                      if (issue?.message) message.error(issue?.message);
                    });
                  }
                }}
              >
                {configMode ? (
                  <IoSaveOutline size={16} />
                ) : (
                  <BsGear size={16} />
                )}
              </Button>
            </Tooltip>
          </div>
        </div>
      </Drawer>
    </>
  );
}

LongitugionalProfile.pluginName = "Perfil Longitudinal";

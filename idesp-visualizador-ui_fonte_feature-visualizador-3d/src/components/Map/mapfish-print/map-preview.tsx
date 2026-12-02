import { MapContainer, useMap, useMapEvents } from "react-leaflet";
import { RenderLayers } from "../leaflet";
import { useEffect, useMemo } from "react";
import { useMapfishCapabilities, useReport } from "./use-report";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { Attribute } from ".";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "../../ui/select";
import { Label } from "../../ui/label";
import { useForceKey } from "../../../utils/forceUpdateKey";

function RepostActions({ form }: { form: UseFormReturn }) {
  const { setValue, watch } = form;
  const map = useMap();

  const center = map.getCenter();
  const projectedCenter = map.options.crs?.project?.(center) ?? {
    x: 0,
    y: 0
  };
  const zoom = map.getZoom();
  const csr = map.options.crs?.code;

  useMapEvents({
    moveend: () => {
      const center = map.getCenter();
      const def = {
        x: 0,
        y: 0
      };
      const projectedCenter = map.options.crs?.project?.(center) ?? def;

      const getNorthWest =
        map.options.crs?.project?.(map.getBounds().getNorthWest()) ?? def;
      const getSouthEast =
        map.options.crs?.project?.(map.getBounds().getSouthEast()) ?? def;

      const zoom = map.getZoom();
      const csr = map.options.crs?.code;

      setValue("mapfish.map-center", [projectedCenter.x, projectedCenter.y]);
      setValue("mapfish.map-bbox", [
        getNorthWest.x,
        getNorthWest.y,
        getSouthEast.x,
        getSouthEast.y
      ]);
      setValue("mapfish.map-zoom", zoom);
      setValue("mapfish.map-crs", csr);
    }
  });

  useEffect(() => {
    setValue("mapfish.map-center", [projectedCenter.x, projectedCenter.y]);
    setValue("mapfish.map-bbox", map.getBounds().toBBoxString().split(","));
    setValue("mapfish.map-zoom", zoom);
    setValue("mapfish.map-crs", csr);
    map.flyTo(center, zoom, { animate: false });
  }, [
    center,
    center.lat,
    center.lng,
    csr,
    map,
    projectedCenter.x,
    projectedCenter.y,
    setValue,
    watch,
    zoom
  ]);

  return null;
}

export function MapPreview({ form }: { form: UseFormReturn }) {
  const parent = useFormContext();
  const map = useMap();
  const zoom = map.getZoom();
  const center = map.getCenter();
  const { isOpen } = useReport();

  const { config } = useMapfishCapabilities(form.watch("mapfish.app-print"));
  const layouts = config?.layouts ?? [];
  function fields(attrs: Attribute[]): Attribute | undefined {
    return attrs.find((attr) => attr.type === "MapAttributeValues");
  }
  const attribute = fields(
    layouts.find(
      (layout: { name: string }) =>
        layout.name === form.watch("mapfish.app-layout")
    )?.attributes ?? []
  );
  const layout = form.watch("mapfish.app-layout");
  const key = useMemo(
    () => zoom + "-" + center.lat + "-" + center.lng,
    [zoom, center]
  );
  const up = useForceKey(isOpen, key + layout);
  const proportion =
    attribute?.clientInfo?.height / attribute?.clientInfo?.width;

  const maxDpi = attribute?.clientInfo?.maxDPI ?? 0;
  const dpisSuggertions = attribute?.clientInfo?.dpiSuggestions ?? [];

  const dpis = (
    dpisSuggertions.includes(maxDpi)
      ? dpisSuggertions
      : dpisSuggertions.concat(maxDpi)
  ).filter(Boolean);

  const dpiAtual = form.watch("mapfish.app-dpi");

  useEffect(() => {
    if (dpiAtual) return;
    const setedDpi = dpis[parseInt(String(dpis.length / 2))] ?? dpis[0];
    if (!setedDpi) return;
    form.setValue("mapfish.app-dpi", String(setedDpi));
  }, [dpiAtual, dpis, form, maxDpi]);

  const layers = parent.watch("folders");

  const bases = parent.watch("bases");

  useEffect(() => {
    form.setValue("mapfish.map-layers", layers);
    const base = bases.find((l) => l.active) ?? bases[0];
    form.setValue("mapfish.map-base", base);
    console.log("parent", base);
  }, [bases, form, layers, map, parent]);

  return (
    <>
      {!!maxDpi && (
        <Select
          value={dpiAtual}
          onValueChange={(value) => form.setValue("mapfish.app-dpi", value)}
        >
          <Label>Resolução</Label>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {dpis.map((dpi: number) => (
                <SelectItem value={String(dpi)}>{dpi} dpi</SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
      <MapContainer
        style={{ width: "370px", height: `${proportion * 374}px` }}
        zoomSnap={0}
        key={up}
        zoomDelta={0.25}
        zoomControl={false}
        attributionControl={false}
        className="z-0 border border-black"
        bounds={map.getBounds()}
        center={center}
        zoom={zoom}
      >
        <RepostActions form={form} />
        <RenderLayers />
      </MapContainer>
    </>
  );
}

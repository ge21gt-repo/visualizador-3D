import { Marker, useMap } from "react-leaflet";
import { getGeomLeaflet } from "../../../utils/obj";
import { useEffect } from "react";
import { useFormContext } from "react-hook-form";
import L from "leaflet";
import { icon, shadow } from "../feature-group/geojson";
import { convertDMSToDD } from "../../search/hook/useSearchCoordinatesDMS";

export function CoordinatesSearchDMS() {
  const form = useFormContext();
  const map = useMap();
  const latDegrees = form.watch("latDegrees");
  const latMinutes = form.watch("latMinutes");
  const latSeconds = form.watch("latSeconds");
  const longDegrees = form.watch("longDegrees");
  const longMinutes = form.watch("longMinutes");
  const longSeconds = form.watch("longSeconds");
  const latDirection = form.watch("latDirection");
  const longDirection = form.watch("longDirection");

  useEffect(() => {
    if (
      latDegrees &&
      latMinutes &&
      latSeconds &&
      longDegrees &&
      longMinutes &&
      longSeconds
    ) {
      const latDMS = convertDMSToDD(
        latDegrees,
        latMinutes,
        latSeconds,
        latDirection,
        longDirection,
      );
      const longDMS = convertDMSToDD(
        longDegrees,
        longMinutes,
        longSeconds,
        latDirection,
        longDirection,
      );

      const bounds = [
        [latDMS, longDMS], // Sudoeste
        [latDMS, longDMS], // Nordeste
      ];

      map.flyToBounds(bounds as any, {
        animate: false,
        maxZoom: 20,
      });

      // Mesmo bug/correção do coordinates-search (decimal): "map.flyToBounds"
      // só afeta o Leaflet 2D. "map-extent" é o campo que o modo Cesium 3D
      // observa de verdade.
      form.setValue("map-extent", [
        [latDMS, longDMS],
        [latDMS, longDMS],
      ]);
    }
  }, [
    map,
    form,
    latDegrees,
    latMinutes,
    latSeconds,
    longDegrees,
    longMinutes,
    longSeconds,
    latDirection,
    longDirection,
  ]);

  const latDMS = convertDMSToDD(
    latDegrees,
    latMinutes,
    latSeconds,
    latDirection,
    longDirection,
  );

  const longDMS = convertDMSToDD(
    longDegrees,
    longMinutes,
    longSeconds,
    latDirection,
    longDirection,
  );

  if (!latDMS || !longDMS) return <></>;

  const pointDMS = latDMS &&
    longDMS && {
      type: "Point",
      coordinates: [longDMS, latDMS],
    };

  return (
    <Marker
      icon={
        new L.Icon({
          shadowUrl: shadow,
          iconUrl: icon,
          iconSize: [25, 41],
          iconAnchor: [12.5, 41],
        })
      }
      position={getGeomLeaflet(pointDMS) as any}
    />
  );
}

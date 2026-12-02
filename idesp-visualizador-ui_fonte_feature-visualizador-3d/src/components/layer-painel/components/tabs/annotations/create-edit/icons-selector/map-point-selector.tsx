import { useFormContext } from "react-hook-form";
import { useMap, GeoJSON } from "react-leaflet";
import { FORM_ANNOTATIONS_BASE_KEY } from "../..";
import { useEffect, useMemo } from "react";
import L, { PointExpression } from "leaflet";
import { MarkerUtils } from "../../../../../../../utils/marker/MarkerUtils";
import { icon } from "../../../../../../Map/feature-group/geojson";

export function useAnnotationPointMapSelector() {
  const form = useFormContext();
  const map = useMap();

  const activeSelectionPoint = form.watch(
    FORM_ANNOTATIONS_BASE_KEY + ".activeSelectionPoint"
  );

  const current = form.watch(FORM_ANNOTATIONS_BASE_KEY + ".geoJson");
  const drawControl = useMemo(() => {
    const iconMap = new L.Icon({
      iconUrl: current
        ? MarkerUtils.extraMarkers.markerToDataUrl({
            iconColor: current?.properties?.color,
            iconShape: current?.properties?.shape
          })!
        : icon,
      iconSize: MarkerUtils.extraMarkers.size as PointExpression,
      iconAnchor: MarkerUtils.extraMarkers.size.map((size, i) =>
        !i ? size / 2 : size
      ) as PointExpression
    });

    return new L.Draw.Marker(map as L.DrawMap, {
      icon: iconMap
    });
  }, [current, map, current?.properties]);

  useEffect(() => {
    if (activeSelectionPoint) {
      drawControl.enable();

      map.on(L.Draw.Event.CREATED, (e) => {
        const layer = e.layer;
        const geoJson = layer.toGeoJSON();

        form.setValue(
          FORM_ANNOTATIONS_BASE_KEY + ".geoJson.geometry",
          geoJson.geometry
        );

        form.setValue(
          FORM_ANNOTATIONS_BASE_KEY + ".activeSelectionPoint",
          false
        );
      });

      return () => {
        drawControl.disable();
      };
    }
  }, [activeSelectionPoint, drawControl, form, map]);

  const geoJson = form.watch(FORM_ANNOTATIONS_BASE_KEY + ".geoJson");

  if (geoJson) {
    return (
      <GeoJSON
        key={`${JSON.stringify(geoJson)}`}
        data={geoJson}
        pointToLayer={function (feature, latlng) {
          return L.marker(latlng, {
            icon: new L.Icon({
              iconUrl:
                MarkerUtils.extraMarkers.markerToDataUrl({
                  iconColor: feature.properties.color,
                  iconShape: feature.properties.shape
                }) ?? icon,
              iconSize: MarkerUtils.extraMarkers.size as PointExpression,
              iconAnchor: MarkerUtils.extraMarkers.size.map((size, i) =>
                !i ? size / 2 : size
              ) as PointExpression
            })
          });
        }}
      />
    );
  }
  return null;
}

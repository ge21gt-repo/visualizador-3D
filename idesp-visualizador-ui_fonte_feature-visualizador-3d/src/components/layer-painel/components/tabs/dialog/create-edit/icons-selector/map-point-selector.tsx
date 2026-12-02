import { useFormContext } from "react-hook-form";
import { useMap, GeoJSON } from "react-leaflet";
import { FORM_DIALOGS_BASE_KEY } from "../..";
import { useEffect, useMemo } from "react";
import L, { PointExpression } from "leaflet";
import { MarkerUtils } from "../../../../../../../utils/marker/MarkerUtils";
import { icon } from "../../../../../../Map/feature-group/geojson";

export function useDialogPointMapSelector() {
  const form = useFormContext();
  const map = useMap();

  const activeSelectionPoint = form.watch(
    FORM_DIALOGS_BASE_KEY + ".activeSelectionPoint",
  );

  const current = form.watch(FORM_DIALOGS_BASE_KEY + ".geoJson");

  const drawControl = useMemo(() => {
    const iconMap = new L.Icon({
      iconUrl: current
        ? MarkerUtils.extraMarkers.markerToDataUrl({
            iconColor: current?.properties?.color,
            iconShape: current?.properties?.shape,
          })!
        : icon,
      iconSize: [25, 41],
      iconAnchor: [12, 41],
    });

    switch (activeSelectionPoint) {
      case "Point":
        return new L.Draw.Marker(map as L.DrawMap, {
          icon: iconMap,
        });
      case "LineString":
        return new L.Draw.Polyline(map as L.DrawMap);
      case "Polygon":
        return new L.Draw.Polygon(map as L.DrawMap);
      default:
        return null;
    }
  }, [current, activeSelectionPoint, map]);

  useEffect(() => {
    if (activeSelectionPoint && drawControl) {
      drawControl.enable();

      map.on(L.Draw.Event.CREATED, (e) => {
        const layer = e.layer;

        const geoJson = layer.toGeoJSON();

        form.setValue(
          FORM_DIALOGS_BASE_KEY + ".geoJson.geometry",
          geoJson.geometry,
        );

        form.setValue(FORM_DIALOGS_BASE_KEY + ".activeSelectionPoint", false);
      });

      return () => {
        drawControl.disable();
      };
    }
  }, [activeSelectionPoint, drawControl]);

  const geoJson = form.watch(FORM_DIALOGS_BASE_KEY + ".geoJson");
  if (geoJson) {
    return (
      <GeoJSON
        key={`${JSON.stringify(geoJson)}`}
        data={geoJson}
        pointToLayer={(feature, latlng) => {
          if (feature.geometry.type === "Point") {
            return L.marker(latlng, {
              icon: new L.Icon({
                iconUrl:
                  MarkerUtils.extraMarkers.markerToDataUrl({
                    iconColor: feature.properties.color,
                    iconShape: feature.properties.shape,
                  }) ?? icon,
                iconSize: MarkerUtils.extraMarkers.size as PointExpression,
                iconAnchor: MarkerUtils.extraMarkers.size.map((size, i) =>
                  !i ? size / 2 : size,
                ) as PointExpression,
              }),
            });
          }
          return new L.Layer();
        }}
        style={(feature) => {
          if (
            feature?.geometry.type === "LineString" ||
            feature?.geometry.type === "Polygon"
          ) {
            return {
              color: feature.properties.color,
              weight: 4,
            };
          }
          return {};
        }}
      />
    );
  }
  return null;
}

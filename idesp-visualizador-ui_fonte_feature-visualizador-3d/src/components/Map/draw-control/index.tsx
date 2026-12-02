import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useMemo } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet-draw";
import { uriBuilderByLocation } from "../../../utils/cn";

export function DrawControl() {
  const navigate = useNavigate();
  const location = useLocation();
  const map = useMap();

  const geomType = useMemo(
    () => new URLSearchParams(location.search).get("geomType"),
    [location.search],
  );

  const drawControl = useMemo(() => {
    if (!geomType) return;
    if (!L.Draw[geomType as "Polygon" | "Polyline"]) {
      console.error(`L.Draw.${geomType} is undefined`);
      return;
    }
    return new L.Draw[geomType as "Polygon" | "Polyline" | "Circle"](
      map as L.DrawMap,
      {
        guidelineDistance: 10,
      },
    );
  }, [map, geomType]);

  useEffect(() => {
    if (map && drawControl && geomType) {
      drawControl.enable();

      const drawnItems = new L.FeatureGroup();
      map.addLayer(drawnItems);

      const drawControlFull = new L.Control.Draw({
        edit: {
          featureGroup: drawnItems,
        },
      });
      map.addControl(drawControlFull);

      map.on(L.Draw.Event.CREATED, (e) => {
        const layer = e.layer;
        drawnItems.addLayer(layer);
        map.addLayer(layer);

        navigate(
          uriBuilderByLocation(location, {
            geomType: "",
          }),
        );
      });

      return () => {
        drawControl.disable();
        map.removeControl(drawControlFull);
        // map.removeLayer(drawnItems);
      };
    }
  }, [drawControl, location, map, geomType, navigate]);

  return <></>;
}

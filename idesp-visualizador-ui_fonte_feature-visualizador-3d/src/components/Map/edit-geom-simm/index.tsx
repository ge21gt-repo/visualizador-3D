import { useLocation, useNavigate } from "react-router-dom";
import { EditControl } from "react-leaflet-draw";
import { GetThemeById, useGeometries } from "./useGeometries";
import { useEffect, useMemo } from "react";
import { useFormContext } from "react-hook-form";
import { useMap } from "react-leaflet";
import "./legand";
import L from "leaflet";
import { uriBuilderByLocation } from "../../../utils/cn";
import { layerType } from "../../../service/mock/context-map";
import { useMapContextActions } from "../../../store/mapContextStore";

export const GeomType = {
  POINT: "Marker",
  LINESTRING: "Polyline",
  POLYGON: "Polygon",
};

export const GeomNames = {
  POINT: "Ponto",
  LINESTRING: "Linha",
  POLYGON: "Polígono",
};

const findObjectById = (folders = [] as { layers: layerType[] }[], targetId = "") => {
  for (const folder of folders) {
    for (const layer of folder.layers) {
      if (layer.service.id === targetId) {
        return layer;
      }
    }
  }
  return null; // Return null if the object is not found
};

export function CreateGeom() {
  const navigate = useNavigate();
  const location = useLocation();
  const map = useMap();

  const folders = useFormContext().watch("folders");
  const themeId = useMemo(
    () => new URLSearchParams(location.search).get("themeId"),
    [location.search],
  );
  const geomId = useMemo(
    () => new URLSearchParams(location.search).get("geomId"),
    [location.search],
  );
  const service = findObjectById(folders, themeId!)?.service;
  const { data } = GetThemeById(service);

  const geomTypeCameonCase =
    GeomType?.[data?.geomType as keyof typeof GeomType];
  const geomType = geomTypeCameonCase?.toLowerCase();

  const { create } = useGeometries(service);

  const drawControl = useMemo<L.Draw.Polygon | undefined>(() => {
    if (!geomTypeCameonCase) return;
    return new L.Draw[geomTypeCameonCase as "Polygon"](map as L.DrawMap, {
      guidelineDistance: 10,
    });
  }, [geomTypeCameonCase, map]);

  const { setGeomDrawActive } = useMapContextActions();

  useEffect(() => {
    if (map && drawControl && !geomId) {
      drawControl.enable();
      // Sinaliza ao visualizador que o clique no mapa agora é do desenho
      // (suspende o identify). Espelha exatamente o enable/disable abaixo.
      setGeomDrawActive(true);

      const handleDrawStop = () => {
        navigate(
          uriBuilderByLocation(location, {
            themeId: "",
          }),
        );
      };
      const handleCreated = async (e: L.LeafletEvent) => {
        await create(e.layer.toGeoJSON().geometry);
        map.removeLayer(e.layer);
      };

      map.on(L.Draw.Event.DRAWSTOP, handleDrawStop);
      map.on(L.Draw.Event.CREATED, handleCreated);

      return () => {
        // remove apenas os próprios handlers — map.off(evento) sem a função
        // apagaria listeners de outros componentes no mesmo evento.
        map.off(L.Draw.Event.CREATED, handleCreated);
        map.off(L.Draw.Event.DRAWSTOP, handleDrawStop);
        drawControl.disable();
        setGeomDrawActive(false);
      };
    }
  }, [
    create,
    drawControl,
    geomId,
    geomTypeCameonCase,
    location,
    map,
    navigate,
    setGeomDrawActive,
  ]);
  return <></>;
  return (
    <EditControl
      position="topright"
      onCreated={async (e) => {
        await create(e.layer.toGeoJSON().geometry);
        map.removeLayer(e.layer);
      }}
      edit={{
        edit: false,
        remove: false,
      }}
      draw={{
        rectangle: false,
        circle: false,
        circlemarker: false,
        marker: false,
        polyline: false,
        polygon: false,
        [geomType]: true,
      }}
    />
  );
}

import { useMap, useMapEvent } from "react-leaflet";
import { useEffect, useMemo } from "react";
import { useFormContext } from "react-hook-form";
import { getLayers, IdentifyPopup, withIdentify } from "../popup/identify";
import { useAnnotationPointMapSelector } from "../../layer-painel/components/tabs/annotations/create-edit/icons-selector/map-point-selector";
import { useDialogPointMapSelector } from "../../layer-painel/components/tabs/dialog/create-edit/icons-selector/map-point-selector";
import {
  useCreateMode,
  useEditMode
} from "../popup/identify/wfst/context/useEditMode";
import { CreateFeatureMode } from "../popup/identify/wfst/edit-feature";
import { useAltimetryMode } from "../../ui/side-bar/actions/logintudional-profile";
import {
  useDrawActive,
  useGeomDrawActive,
  useMapContextActions,
  usePolylineActive
} from "../../../store/mapContextStore";
import { FORM_DIALOGS_BASE_KEY } from "../../layer-painel/components/tabs/dialog";
import { FORM_ANNOTATIONS_BASE_KEY } from "../../layer-painel/components/tabs/annotations";

// 0 - 21
export const zoomAreas = [
  200_000, 200_000, 200_000, 200_000, 200_000, 100_000, 40_000, 20_000, 10_000,
  6_000, 3_000, 2_000, 1_000, 600, 400, 200, 100, 80, 60, 40, 20, 20, 10
];

export function DefineGlobalState() {
  const annotation = useAnnotationPointMapSelector();
  const dialog = useDialogPointMapSelector();
  const { editMode } = useEditMode();
  const { createMode } = useCreateMode();
  const { altimetryMode } = useAltimetryMode();

  const map = useMap();
  // const state = useMapHook();
  const form = useFormContext();
  const { setMap } = useMapContextActions();

  // Fluxo "Criar geometria" de camada SIMM (drawer-ge-wfs): a flag é ligada
  // pelo <CreateGeom /> no exato efeito que dá enable/disable no L.Draw, então
  // ela reflete o estado real da ferramenta — não a URL, que pode manter
  // themeId fora do desenho. Enquanto ativa, o clique é do desenho e o
  // identify fica suspenso; concluiu/cancelou (ESC), a flag cai sozinha.
  const geomDrawActive = useGeomDrawActive();

  // Fecha um popup de identify que ainda esteja aberto ao entrar no desenho.
  useEffect(() => {
    if (geomDrawActive && form.getValues("identify")) {
      form.setValue("identify", null);
    }
  }, [geomDrawActive, form]);

  // Disponibiliza a instância do mapa na store global para que a aplicação
  // hospedeira consiga ler a visão atual (bbox/zoom) fora do MapContainer.
  useEffect(() => {
    setMap(map);
    return () => setMap(null);
  }, [map, setMap]);

  const bbox = form.watch("map-extent");
  const services: [] = (
    form.watch("folders")?.map(getLayers)?.map(withIdentify)?.filter(Boolean) ??
    []
  ).flat();

  const idenfityLatLng = form.watch("identify.latLng");

  useEffect(() => {
    if (bbox) {
      map.flyToBounds(bbox, {
        animate: false,
        maxZoom: 20
      });
    }
  }, [bbox, map]);
  const drawActive = useDrawActive();
  const polylineActive = usePolylineActive();
  const activeDialog = form.watch(
    FORM_DIALOGS_BASE_KEY + ".activeSelectionPoint"
  );
  const activeAnnotation = form.watch(
    FORM_ANNOTATIONS_BASE_KEY + ".activeSelectionPoint"
  );

  const hasPluginClickMapActive = useMemo(() => {
    return (
      !services.length ||
      editMode ||
      createMode ||
      altimetryMode ||
      drawActive ||
      polylineActive ||
      activeAnnotation ||
      activeDialog ||
      geomDrawActive
    );
  }, [
    services,
    editMode,
    createMode,
    altimetryMode,
    drawActive,
    polylineActive,
    activeAnnotation,
    activeDialog,
    geomDrawActive
  ]);

  useMapEvent("click", (e) => {
    if (hasPluginClickMapActive) return;
    const latLng = e.latlng;

    const zoom = map.getZoom();

    const bbox = latLng.toBounds(zoomAreas[zoom]).toBBoxString();

    form.setValue("identify", {
      crs: "EPSG:4326",
      bbox,
      latLng
    });
  });

  return (
    <>
      {createMode && <CreateFeatureMode.CreateGeom />}
      {idenfityLatLng && <IdentifyPopup latLng={idenfityLatLng} />}
      {annotation}
      {dialog}
    </>
  );
}

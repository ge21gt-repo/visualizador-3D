import { Button } from "../../../../ui/button";
import { BiPencil } from "react-icons/bi";
import { useKc } from "../../../../../service/auth/useKc";
import { useCreateMode, useEditMode } from "./context/useEditMode";
import { FeatureGroup, Marker, Polygon, Polyline, useMap } from "react-leaflet";
import { getGeomLeaflet } from "../../../../../utils/obj";
import { useCallback, useEffect } from "react";
import { bbox } from "@turf/turf";
import * as L from "leaflet";
import { DescribeFeature } from "../service";
import { useLayer } from "../../../../layer-painel/components/folder/hook";
import { layerType } from "../../../../../service/mock/context-map";
import { message } from "antd";
import { Dialog, DialogContent } from "../../../../ui/ui/dialog";
import { Content } from "../content";
import { Header } from "../header";
import { getTitle } from "../../../../layer-painel/components/folder/folder-item";
import { useFormContext } from "react-hook-form";

export const EDITABLE_RULES = ["ADMIN", "GESTOR", "EDITOR", "PUBLICADOR"];

export function EditFeatureMode() {
  const { hasResourceRole } = useKc();
  const {
    editMode,
    actions: { toggle }
  } = useEditMode();
  const canEdit = EDITABLE_RULES.some((role) => hasResourceRole(role));

  const toggleEditing = useCallback(() => {
    toggle();
  }, [toggle]);

  if (!canEdit) return null;

  return (
    <Button onClick={toggleEditing} variant="link">
      {!editMode ? "Modo edição" : "Cancelar edição"}
    </Button>
  );
}

export function CreateFeatureMode(props: layerType) {
  const { hasResourceRole } = useKc();
  const { actions } = useCreateMode();
  const { data } = useLayer(props.service);
  const form = useFormContext();

  const { data: describe, isLoading } = DescribeFeature({
    server: data?.getMap,
    layerName: props.service.layerName
  });

  const createFeature = useCallback(() => {
    const describeLayer = describe?.data?.featureTypes?.[0];

    if (!describeLayer) return message.error("Nenhuma coluna foi encontrada.");

    actions.toggle(true, {
      featureType: describe.data,
      ctxService: props.service
    });
    form.setValue("identify", {});
    
  }, [actions, describe?.data, form, props.service]);

  const canEdit = EDITABLE_RULES.some((role) => hasResourceRole(role));
  if (!canEdit || isLoading) return null;

  return <BiPencil onClick={createFeature} />;
}

function CreateGeom() {
  const { createMode, form } = useCreateMode();

  const { data } = useLayer(form.ctxService);

  if (!createMode) return null;

  return (
    <Dialog open modal={false}>
      <DialogContent noClose noDrag>
        <Header title={getTitle(data)} />
        <section className="pt-4 max-h-80 overflow-auto">
          <Content.ContentCreate />
        </section>
      </DialogContent>
    </Dialog>
  );
}

CreateFeatureMode.CreateGeom = CreateGeom;

export const avaliableNames = {
  Polygon: "Polygon",
  Polyline: "Polyline",
  Marker: "Marker"
};

export const avaliableEdit = {
  multipolygon: avaliableNames.Polygon,
  polygon: avaliableNames.Polygon,
  multilinestring: avaliableNames.Polyline,
  linestring: avaliableNames.Polyline,
  multipoint: avaliableNames.Marker,
  point: avaliableNames.Marker
};

export function ShowAndEditGeom({
  geojson,
  onEdit
}: {
  geojson: any;
  onEdit: any;
}) {
  const { editMode } = useEditMode();
  const map = useMap();

  useEffect(() => {
    if (geojson && editMode) {
      const bounds = bbox(geojson);
      map.fitBounds([
        [bounds[1], bounds[0]],
        [bounds[3], bounds[2]]
      ]);
    }
  }, [geojson, editMode, map]);

  useEffect(() => {
    if (!editMode) return;
    const editableLayers = new L.FeatureGroup();
    const geomType = String(geojson.geometry.type) ?? "polygon";
    const geom = getGeomLeaflet(geojson.geometry);

    const edit = new (L as any)[
      avaliableEdit[
        geomType.toLowerCase() as keyof typeof avaliableEdit
      ].toLowerCase()
    ](geom, {});

    editableLayers.addLayer(edit);
    map.addLayer(editableLayers);

    const drawControl = new L.Control.Draw({
      edit: {
        remove: false,
        featureGroup: editableLayers,
        edit: false // desabilita edição padrão
      },
      draw: {
        polygon: false,
        polyline: false,
        rectangle: false,
        circle: false,
        marker: false,
        circlemarker: false
      }
    });
    map.addControl(drawControl);

    edit?.editing?.enable?.();

    map.on(L.Draw.Event.EDITMOVE, onEdit);

    edit.on("edit", onEdit);
    edit.on(L.Draw.Event.EDITMOVE, onEdit);

    return () => {
      map.removeControl(drawControl);
      map.removeLayer(editableLayers);
    };
  }, [geojson, editMode]);

  if (!geojson || editMode || !geojson?.geometry) return null;

  return (
    <FeatureGroup key={JSON.stringify({ geojson, editMode })}>
      <RenderGeom geometries={geojson} />
    </FeatureGroup>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function RenderGeom({ geometries }: any) {
  const geom = getGeomLeaflet(geometries?.geometry);

  switch (geometries.geometry.type) {
    case "Point":
    case "MultiPoint":
      return <Marker position={geom} />;
    case "LineString":
    case "MultiLineString":
      return <Polyline positions={geom} />;
    case "Polygon":
    case "MultiPolygon":
      return <Polygon fill={true} positions={geom} />;
    default:
      <></>;
  }
}

import { GeoJSON } from "react-leaflet";
import { useLayer } from "../../layer-painel/components/folder/hook";

import icon from "../../../assets/marker-icon.png";
import iconGreen from "../../../assets/marker-icon-green.png";
import shadow from "../../../assets/marker-shadow.png";

export { icon, shadow };

import L from "leaflet";
import * as Cesium from "cesium";
import { useLocation, useNavigate } from "react-router-dom";
import { uriBuilderByLocation } from "../../../utils/cn";
import { useEffect, useMemo, useRef } from "react";
import { usePainel } from "../../layer-painel/hook";
import { Annotation } from "../../layer-painel/components/tabs";
import { useFormContext } from "react-hook-form";
import { usePainelDataGrid } from "../../data-grid/hook/usePainelDataGrid";
import {
  applyClientFilters,
  ClientFiltersByField,
} from "../../data-grid/helpers/client-filter";
import { useCesiumContext, useMapType } from "../leaflet";

// Modo Cesium do GeoJsonLayer: mesma fonte de dados (`geometries`) do modo
// Leaflet, mas drapeada no terreno via Cesium.GeoJsonDataSource. Não tenta
// replicar a navegação por clique/seleção do modo Leaflet (Cesium usa outra
// forma de interação) — é o mesmo nível de suporte que WMSTileLayer/
// TMSTileLayer já têm hoje pro modo 3D.
function GeoJsonCesiumLayer({
  data,
  color,
}: {
  data?: GeoJSON.FeatureCollection | null;
  color?: string;
}) {
  const context = useCesiumContext();
  const dataSourceRef = useRef<Cesium.GeoJsonDataSource>();

  useEffect(() => {
    if (!context || !data) return;
    let cancelled = false;
    const fillColor = Cesium.Color.fromCssColorString(color || "#3388ff").withAlpha(0.4);
    const strokeColor = Cesium.Color.fromCssColorString(color || "#3388ff");

    Cesium.GeoJsonDataSource.load(data, {
      clampToGround: true,
      fill: fillColor,
      stroke: strokeColor,
      strokeWidth: 2,
    })
      .then((dataSource) => {
        if (cancelled) {
          dataSource.entities.removeAll();
          return;
        }
        context.dataSources.add(dataSource);
        dataSourceRef.current = dataSource;
      })
      .catch((err) => console.error("Falha ao carregar camada GeoJSON no Cesium:", err));

    return () => {
      cancelled = true;
      if (dataSourceRef.current) {
        context.dataSources.remove(dataSourceRef.current, true);
        dataSourceRef.current = undefined;
      }
    };
  }, [context, data, color]);

  return null;
}

function SelectedGeom({
  geometry,
  themeId
}: {
  geometry?: GeoJSON.Geometry;
  themeId: string | null;
}) {
  const navigate = useNavigate();
  const location = useLocation();

  if (!geometry) return null;

  return (
    <GeoJSON
      key={JSON.stringify(geometry)}
      data={geometry}
      eventHandlers={{
        click: (e) => {
          navigate(
            uriBuilderByLocation(location, {
              themeId,
              geomId: e.layer.feature.id
            })
          );
        }
      }}
      pointToLayer={function (_, latlng) {
        return L.marker(latlng, {
          icon: new L.Icon({
            shadowUrl: shadow,
            iconUrl: iconGreen,
            iconSize: [25, 41],
            iconAnchor: [12.5, 41]
          })
        });
      }}
      style={{
        color: "yellow",
        weight: 2,
        opacity: 1,
        fill: true
      }}
    />
  );
}

function filterSelected(
  geometries: GeoJSON.FeatureCollection,
  geomId: string | null
) {
  if (!geomId) return geometries;
  return {
    ...geometries,
    features:
      geometries?.features?.filter?.((f) => f.id != geomId) ??
      geometries?.features ??
      []
  };
}

export function GeoJsonLayer({ layer }: any) {
  const form = useFormContext();
  const { isCesium } = useMapType();
  const navigate = useNavigate();
  const location = useLocation();
  const geomId = useMemo(
    () => new URLSearchParams(location.search).get("geomId"),
    [location.search]
  );
  const themeId = useMemo(
    () => new URLSearchParams(location.search).get("themeId"),
    [location.search]
  );
  const { data } = useLayer({ ...layer.service, geomId });

  // "Sincronizar Mapa": quando ativo, aplica no mapa os mesmos filtros
  // definidos por coluna na tabela (Consultar Dados) desta camada.
  const { filters } = usePainelDataGrid();
  const layerFilter = filters.get(layer.service);
  const mapSync = !!layerFilter?.map_sync;
  const clientFilters = layerFilter?.client_filters as
    | ClientFiltersByField
    | undefined;

  const isSelectedTheme = layer.service.id === themeId;
  const selectedGeometry = useMemo(
    () =>
      isSelectedTheme &&
      data?.geometries?.features?.find?.((f) => f.id == geomId),
    [data?.geometries?.features, geomId, isSelectedTheme]
  );

  const geometries = useMemo(() => {
    const base = isSelectedTheme
      ? filterSelected(data?.geometries, geomId)
      : data?.geometries;

    if (!mapSync || !clientFilters || !base?.features?.length) return base;

    return {
      ...base,
      features: applyClientFilters(base.features, clientFilters),
    };
  }, [data, geomId, isSelectedTheme, mapSync, clientFilters]);

  useEffect(() => {
    const hasIdentify = !!form.watch("identify");
    if (!hasIdentify) return;
    if (!geomId) return;
    form.setValue("identify", null);
  }, [form, geomId]);

  if (!data) return null;

  if (isCesium) {
    return <GeoJsonCesiumLayer data={geometries} color={layer.options?.color} />;
  }

  return (
    <>
      <SelectedGeom geometry={selectedGeometry} themeId={themeId} />
      <GeoJSON
        key={JSON.stringify(geometries)}
        data={geometries}
        eventHandlers={{
          click: (e) => {
            navigate(
              uriBuilderByLocation(location, {
                themeId: data.id,
                geomId: e.layer.feature.id
              })
            );
            // navigate(`simm/geometries?themeId=${themeId}&geomId=${geometry.id}`);
          }
        }}
        pointToLayer={function (_, latlng) {
          return L.marker(latlng, {
            icon: new L.Icon({
              shadowUrl: shadow,
              iconUrl: icon,
              iconSize: [25, 41],
              iconAnchor: [12.5, 41]
            })
          });
        }}
        style={{
          ...layer.options
        }}
      />
    </>
  );
}

export function GeoJsonAnnotationLayer({ layer }: any) {
  const { toggle } = usePainel();

  const { data } = useLayer(layer.service);
  if (!data) return null;
  return (
    <GeoJSON
      key={JSON.stringify(data.geometries)}
      data={data.geometries}
      eventHandlers={{
        click: (e) => {
          toggle(Annotation.displayName);
          // geomId: e.layer.feature.id
          // navigate(`simm/geometries?themeId=${themeId}&geomId=${geometry.id}`);
        }
      }}
      pointToLayer={function (_, latlng) {
        return L.marker(latlng, {
          icon: new L.Icon({
            shadowUrl: shadow,
            iconUrl: icon,
            iconSize: [25, 41],
            iconAnchor: [12.5, 41]
          })
        });
      }}
      style={{
        ...layer.options
      }}
    />
  );
}

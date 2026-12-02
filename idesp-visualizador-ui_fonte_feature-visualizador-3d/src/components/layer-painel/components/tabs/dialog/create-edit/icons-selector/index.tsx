import { FeatureGroup, Marker, Tooltip, useMap } from "react-leaflet";
import { Dialog } from "..";
import { capitalize } from "../../../../../../../utils/jsonUtil";
import { MarkerUtils } from "../../../../../../../utils/marker/MarkerUtils";
import { usePainel } from "../../../../../hook";
import { Header } from "./header";
import L, { PointExpression } from "leaflet";

import { GeoJSON } from "react-leaflet";
import { icon } from "../../../../../../Map/feature-group/geojson";
import { useFormContext } from "react-hook-form";
import { Dialogs, FORM_DIALOGS_BASE_KEY } from "../..";
import { cn, uriBuilderByLocation } from "../../../../../../../utils/cn";
import { useCallback, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export function IconsSelecto() {
  const form = useFormContext();
  const { toggle } = usePainel();
  const selectedIcon = form.watch(
    FORM_DIALOGS_BASE_KEY + ".geoJson.properties",
  );
  const icons = MarkerUtils.extraMarkers.getGrid();

  const toggleIcon = useCallback(
    ({ color, shape }: any) => {
      return () => {
        form.setValue(FORM_DIALOGS_BASE_KEY + ".geoJson.properties", {
          ...selectedIcon,
          color,
          shape,
        });
        toggle(Dialog.displayName);
      };
    },
    [form, selectedIcon, toggle],
  );

  return (
    <div
      className="flex h-full w-full flex-col gap-3 py-4 text-Primary-600"
      style={{ height: "calc(100% - 120px)" }}
    >
      <Header />
      {icons.map((icon) => (
        <>
          {capitalize(icon.name)}
          <div className="flex flex-wrap">
            {icon.markers.map((marker) => (
              <div
                onClick={toggleIcon(marker.style)}
                className={cn(
                  "bg-Primary-400 h-8 w-8",
                  MarkerUtils.extraMarkers.matches(
                    {
                      iconColor: selectedIcon?.color,
                      iconShape: selectedIcon?.shape,
                    },
                    marker.style,
                  )
                    ? "border border-red-500"
                    : "",
                )}
                style={marker.thumbnailStyle}
              />
            ))}
          </div>
        </>
      ))}
    </div>
  );
}

IconsSelecto.displayName = "IconSelecto";

import { center } from "@turf/turf";
import {
  DialogType,
  GetDialog,
  GetDialogsByContext,
  useQueryVariables,
  useWsDialogs,
} from "../../../../../../../service/dialogs/index.service";

export function IconsMapPreview({ layer }: any) {
  const form = useFormContext();
  const { toggle } = usePainel();

  useWsDialogs(layer.service);
  const map = useMap();
  const navigate = useNavigate();
  const location = useLocation();
  const dialogId = useQueryVariables("dialogId");
  const { data } = GetDialogsByContext(layer.service);
  const { data: currentDialog, isError } = GetDialog(dialogId);

  useEffect(() => {
    if (isError) {
      navigate(uriBuilderByLocation(location, { dialogId: null }));
    } else if (currentDialog) {
      const centerPoint = currentDialog.geoJson
        ? center(JSON.parse(currentDialog.geoJson))
        : null;
      if (!centerPoint) {
        return;
      }
      map.flyTo(
        centerPoint.geometry.coordinates.reverse() as [number, number],
        undefined,
        {
          animate: false,
        },
      );
    }
  }, [currentDialog, isError, location, map, navigate, toggle]);

  const filterDialogs = form.watch("filterDialogs");
  const dialogs = (data ?? [])
    .sort(
      (a, b) =>
        new Date(b.lastModification).getTime() -
        new Date(a.lastModification).getTime(),
    )
    .filter((dialog: DialogType) => {
      if (!filterDialogs) return true;
      return dialog.title
        .toLowerCase()
        .includes(filterDialogs?.toLowerCase?.());
    });

  if (!dialogs) return null;

  return (
    <>
      {dialogs.map((dialog: DialogType) => (
        <GeoJSON
          key={`${dialogs.length}-${filterDialogs}-${dialog.geoJson}`}
          data={dialog.geoJson ? JSON.parse(dialog.geoJson) : null}
          pointToLayer={function (feature, latlng) {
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
          eventHandlers={{
            click: () => {
              navigate(
                uriBuilderByLocation(location, {
                  dialogId: dialog.id,
                }),
              );
              toggle(Dialogs.displayName, true);
            },
          }}
        />
      ))}
    </>
  );
}

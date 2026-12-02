import { FeatureGroup, Marker, Tooltip, useMap } from "react-leaflet";
import { Annotation } from "..";
import { capitalize } from "../../../../../../../utils/jsonUtil";
import { MarkerUtils } from "../../../../../../../utils/marker/MarkerUtils";
import { usePainel } from "../../../../../hook";
import { Header } from "./header";
import L, { PointExpression } from "leaflet";
import {
  AnnotationType,
  GetAnnotationById,
  GetAnnotations,
  useQueryVariables,
  useWsAnnotations
} from "../../../../../../../service/annotations/index.service";
import { GeoJSON } from "react-leaflet";
import { icon } from "../../../../../../Map/feature-group/geojson";
import { useFormContext } from "react-hook-form";
import { FORM_ANNOTATIONS_BASE_KEY } from "../..";
import { cn, uriBuilderByLocation } from "../../../../../../../utils/cn";
import { useCallback, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export function IconsSelector() {
  const form = useFormContext();
  const { toggle } = usePainel();
  const selectedIcon = form.watch(
    FORM_ANNOTATIONS_BASE_KEY + ".geoJson.properties"
  );
  const icons = MarkerUtils.extraMarkers.getGrid();

  const toggleIcon = useCallback(
    ({ color, shape }: any) => {
      return () => {
        form.setValue(FORM_ANNOTATIONS_BASE_KEY + ".geoJson.properties", {
          ...selectedIcon,
          color,
          shape
        });
        toggle(Annotation.displayName);
      };
    },
    [form, selectedIcon, toggle]
  );

  return (
    <div
      className="flex w-full h-full flex-col gap-3 py-4 text-Primary-600"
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
                  "w-8 h-8 bg-Primary-400",
                  MarkerUtils.extraMarkers.matches(
                    {
                      iconColor: selectedIcon?.color,
                      iconShape: selectedIcon?.shape
                    },
                    marker.style
                  )
                    ? "border border-red-500"
                    : ""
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

IconsSelector.displayName = "IconSelector";

import { center } from "@turf/turf";

export function IconsMapPreview({ layer }: any) {
  const form = useFormContext();
  const { toggle } = usePainel();

  useWsAnnotations(layer.service);
  const map = useMap();
  const navigate = useNavigate();
  const location = useLocation();
  const annotationId = useQueryVariables("annotationId");
  const { data } = GetAnnotations(layer.service);
  const { data: currentAnnotation, isError } = GetAnnotationById(annotationId);

  useEffect(() => {
    if (isError) {
      navigate(uriBuilderByLocation(location, { annotationId: null }));
    } else if (currentAnnotation) {
      const centerPoint = center(JSON.parse(currentAnnotation.geoJson));
      map.flyTo(
        centerPoint.geometry.coordinates.reverse() as [number, number],
        undefined,
        {
          animate: false
        }
      );
    }
  }, [currentAnnotation, isError, location, map, navigate, toggle]);

  const filterAnnotations = form.watch("filterAnnotations");
  const annotations = (data ?? [])
    .sort(
      (a, b) =>
        new Date(b.lastModification).getTime() -
        new Date(a.lastModification).getTime()
    )
    .filter((annotation: AnnotationType) => {
      if (annotation.id === annotationId) return false;
      if (!filterAnnotations) return true;
      return annotation.title
        .toLowerCase()
        .includes(filterAnnotations?.toLowerCase?.());
    });

  if (!data) return null;

  return (
    <>
      {annotations.map((annotation: AnnotationType) => (
        <GeoJSON
          key={`${annotations.length}-${filterAnnotations}-${annotation.geoJson}`}
          data={JSON.parse(annotation.geoJson)}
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
          eventHandlers={{
            click: () => {
              navigate(
                uriBuilderByLocation(location, {
                  annotationId: annotation.id
                })
              );
              toggle(Annotation.displayName, true);
            }
          }}
        />
      ))}
    </>
  );
}

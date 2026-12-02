import { useLocation, useNavigate } from "react-router-dom";
import { MarkerUtils } from "../../../../../utils/marker/MarkerUtils";
import { usePainel } from "../../../hook";
import { Annotation } from "./create-edit";
import { uriBuilderByLocation } from "../../../../../utils/cn";
import { AnnotationType } from "../../../../../service/annotations/index.service";
import { useCallback } from "react";

export function CardAnnotation({ annotation }: { annotation: AnnotationType }) {
  const { toggle } = usePainel();
  const location = useLocation();
  const navigate = useNavigate();
  const feature = JSON.parse(annotation.geoJson);
  const lastModification = new Date(annotation.lastModification);
  const open = useCallback(() => {
    navigate(uriBuilderByLocation(location, { annotationId: annotation.id }));
    toggle(Annotation.displayName);
  }, [annotation.id, location, navigate, toggle]);
  return (
    <div
      className="w-full min-h-20 bg-Primary-300 rounded-lg flex items-center justify-between px-4 cursor-pointer hover:shadow hover:border"
      onClick={open}
    >
      <div className="flex gap-2">
        <div
          className="w-8 h-8 bg-Primary-400 rounded-full"
          style={MarkerUtils.extraMarkers.makeThumbnail(
            feature.properties.color,
            feature.properties.shape
          )}
        />
        <div className="flex flex-col">
          <span className="text-sm text-wrap text-Primary-600">
            {annotation.title}
          </span>
          <span className="text-sm text-wrap text-Primary-500">
            {lastModification.toLocaleDateString() +
              " " +
              lastModification.toLocaleTimeString()}
          </span>
        </div>
      </div>
    </div>
  );
}

import { useFormContext } from "react-hook-form";
import { Header } from "./header";
import { Input } from "../../../../ui/input";
import { Button } from "../../../../ui/button";
import { Download, Plus } from "lucide-react";
import { usePainel } from "../../../hook";
import { Annotation, DEFAULT_GEOJSON_ANNOTATION, useEditPluginAuth } from "./create-edit";
import { PiFunnelLight } from "react-icons/pi";
import { CardAnnotation } from "./card-annotation";
import {
  AnnotationType,
  GetAnnotations,
  GetAnnotationsByContexts,
  useQueryVariables
} from "../../../../../service/annotations/index.service";
import { Tooltip } from "antd";
import { useMemo } from "react";
import { CONTEXT_URL } from "../../../../ui/side-bar/actions/save-context";
import { uriBuilderByLocation } from "../../../../../utils/cn";
import { useLocation, useNavigate } from "react-router-dom";
import { useKc } from "../../../../../service/auth/useKc";

export const FORM_ANNOTATIONS_BASE_KEY = "annotations";

export function downloadGeoJson(
  annotations: AnnotationType[],
  fileName: string = "annotations.geojson"
) {
  const geoJson = {
    type: "FeatureCollection",
    features: annotations.map((annotation) => {
      const json = JSON.parse(annotation.geoJson);
      return {
        ...json,
        properties: {
          ...json.properties,
          title: annotation.title,
          description: annotation.description,
          createdAt: annotation.creation,
          createdBy: annotation.createdBy,
          changedBy: annotation.changedBy,
        }
      };
    })
  };

  const blob = new Blob([JSON.stringify(geoJson)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  a.remove();
}

function getAllAnnotations(folders: []) {
  const layers = folders.flatMap((folder: any) => folder.layers);
  return layers
    .filter((l) => l.service.type === "annotations")
    .map((l) => l.service);
}
export function Annotations() {
  const contexto = useQueryVariables("contexto");
  const { toggle } = usePainel();
  const form = useFormContext();
  GetAnnotations({
    id: contexto!,
    url: `${CONTEXT_URL}/api/annotations/by-context/${contexto}`
  });
  const folders = form.watch("folders");

  const allAnnotations = useMemo(() => getAllAnnotations(folders), [folders]);

  const { data } = GetAnnotationsByContexts(allAnnotations);

  const filterAnnotations = form.watch("filterAnnotations");

  const annotations = (data ?? [])
    .sort(
      (a, b) =>
        new Date(b.lastModification).getTime() -
        new Date(a.lastModification).getTime()
    )
    .filter((annotation: AnnotationType) => {
      if (!filterAnnotations) return true;
      return annotation.title
        .toLowerCase()
        .includes(filterAnnotations?.toLowerCase?.());
    });
  const navigate = useNavigate();
  const location = useLocation();
  const { hasResourceRole } = useKc();
  const { canEdit } = useEditPluginAuth(FORM_ANNOTATIONS_BASE_KEY);


  const canCreateOrEdit = canEdit;

  const canDownload = ["ADMIN", "GESTOR"].some(hasResourceRole);

  return (
    <div
      className="flex w-full h-full flex-col gap-3 py-4 text-Primary-600"
      style={{ height: "calc(100% - 120px)" }}
    >
      <Header />
      <section className="flex flex-col h-full pr-2 gap-2">
        <div className="w-full flex gap-2">
          <div className="w-full">
            <Input
              {...form.register("filterAnnotations")}
              placeholder="Filtrar anotações"
              icon={
                <PiFunnelLight
                  className="absolute right-0 top-[50%]"
                  style={{ transform: "translate(-50%, -50%)" }}
                />
              }
            />
          </div>
          {canCreateOrEdit && (
            <Button
              onClick={() => {
                toggle(Annotation.displayName);
                navigate(
                  uriBuilderByLocation(location, { annotationId: null })
                );
                form.setValue(
                  FORM_ANNOTATIONS_BASE_KEY,
                  DEFAULT_GEOJSON_ANNOTATION
                );
              }}
            >
              <Plus size={18} />
            </Button>
          )}
          {canDownload && <Tooltip title="Baixar GeoJSON">
            <Button
              disabled={!annotations.length}
              onClick={() => downloadGeoJson(annotations)}
            >
              <Download size={18} />
            </Button>
          </Tooltip>}
        </div>
        <div className="flex flex-col h-full overflow-scroll gap-2">
          {annotations.map((annotation) => (
            <CardAnnotation key={annotation.id} annotation={annotation} />
          ))}
        </div>
      </section>
    </div>
  );
}

Annotations.displayName = "Annotations";

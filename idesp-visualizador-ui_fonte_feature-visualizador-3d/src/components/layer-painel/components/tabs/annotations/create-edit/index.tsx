import { Controller, useFormContext } from "react-hook-form";
import { Header } from "../header";
import { Input } from "../../../../../ui/input";
import { Button } from "../../../../../ui/button";
import { TiPinOutline } from "react-icons/ti";
import { PiMapPin } from "react-icons/pi";
import { BiTrash } from "react-icons/bi";
import { Label } from "../../../../../ui/label";
import { Annotations, FORM_ANNOTATIONS_BASE_KEY } from "..";
import { usePainel } from "../../../../hook";
import { IconsSelector } from "./icons-selector";
import { lazy as lazyQuill, Suspense as SuspenseQuill } from "react";
// Quill carregado sob demanda (fora do bundle inicial)
const ReactQuill = lazyQuill(() => import("react-quill"));
import "react-quill/dist/quill.snow.css";
import {
  CreateSaveAnnotation,
  DeleteAnnotation,
  GetAnnotationById,
  useQueryVariables
} from "../../../../../../service/annotations/index.service";
import { useCallback, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { cn, uriBuilderByLocation } from "../../../../../../utils/cn";
import { useAuthHook } from "../../../../../../service/auth";
import { useQueryClient } from "@tanstack/react-query";
import { useKc } from "../../../../../../service/auth/useKc";

function PinSelector() {
  const { toggle } = usePainel();

  return (
    <Button
      className="rounded-none rounded-l-lg"
      tooltip="Escolher icone"
      onClick={() => toggle(IconsSelector.displayName)}
    >
      <TiPinOutline size={18} />
    </Button>
  );
}
function LatLngSelector() {
  const form = useFormContext();
  const annotationId = useQueryVariables("annotationId");
  const selectPoint = () => {
    form.setValue(FORM_ANNOTATIONS_BASE_KEY + ".activeSelectionPoint", true);
  };

  const { mutate } = DeleteAnnotation();
  const canDelete = !!annotationId;
  return (
    <>
      <Button
        className={cn("rounded-none", !canDelete && "rounded-r-lg")}
        tooltip="Criar ponto"
        onClick={selectPoint}
      >
        <PiMapPin size={18} />
      </Button>
      {canDelete && (
        <Button
          onClick={() => mutate(annotationId)}
          className="rounded-none rounded-r-lg"
          tooltip="Excluir anotação"
        >
          <BiTrash size={18} />
        </Button>
      )}
    </>
  );
}
function SaveAnnotation() {
  const location = useLocation();
  const navigate = useNavigate();
  const form = useFormContext();
  const { toggle } = usePainel();
  const annotationId = useQueryVariables("annotationId");
  const contextId = useQueryVariables("contexto")!;
  const queryClient = useQueryClient();
  const { mutateAsync } = CreateSaveAnnotation();

  const save = useCallback(async () => {
    if (!form.trigger()) return;
    const values = form.getValues(FORM_ANNOTATIONS_BASE_KEY);
    await mutateAsync({
      ...values,
      id: annotationId,
      contextId,
      geoJson: JSON.stringify(values.geoJson)
    });
    navigate(uriBuilderByLocation(location, { annotationId: null }));
    toggle(Annotations.displayName);
    queryClient.invalidateQueries({
      queryKey: ["annotations", contextId]
    });
    form.setValue(FORM_ANNOTATIONS_BASE_KEY + ".geoJson", null);
  }, [
    annotationId,
    contextId,
    form,
    location,
    mutateAsync,
    navigate,
    queryClient,
    toggle
  ]);
  const cancel = () => {
    navigate(uriBuilderByLocation(location, { annotationId: null }));
    toggle(Annotations.displayName);
    form.setValue(FORM_ANNOTATIONS_BASE_KEY, DEFAULT_GEOJSON_ANNOTATION);
  };

  return (
    <>
      <Button className="rounded-none rounded-l-lg" onClick={save}>
        {annotationId ? "Salvar" : "Criar novo"}
      </Button>
      <Button className="rounded-none rounded-r-lg" onClick={cancel}>
        Cancelar
      </Button>
    </>
  );
}

export const useEditPluginAuth = (pluginPath: string) => {
  const form = useFormContext();
  const contexto = useQueryVariables("contexto");
  const currentPlugin = form.getValues(pluginPath);
  const { isAdmin } = useAuthHook();
  const { isAuthenticaded, getTokenParsed } = useKc();

  const token = getTokenParsed();

  if (!currentPlugin) return { canEdit: true };

  const isOtherContextAnnotation = currentPlugin?.contextId !== contexto;
  const isNewAnnotation = !currentPlugin.id;
  const isMyAnnotation = currentPlugin.createdBy === token?.preferred_username;

  const validEdit = (isNewAnnotation || !isOtherContextAnnotation) && contexto;

  return {
    canEdit:
      ((isAuthenticaded && isNewAnnotation) || isMyAnnotation || isAdmin) &&
      validEdit
  };
};

function Actions() {
  const { canEdit } = useEditPluginAuth(FORM_ANNOTATIONS_BASE_KEY);

  if (canEdit)
    return (
      <div className="flex items-center justify-between pr-2">
        <div>
          <PinSelector />
          <LatLngSelector />
        </div>
        <div>
          <SaveAnnotation />
        </div>
      </div>
    );

  return null;
}

export const DEFAULT_GEOJSON_ANNOTATION = {
  title: "",
  description: "",
  geoJson: {
    type: "Feature",
    properties: {
      color: "red",
      shape: "circle"
    },
    geometry: {
      type: "Point",
      coordinates: [0, 0]
    }
  }
};
export function Annotation() {
  const form = useFormContext();
  const annotationId = useQueryVariables("annotationId");
  const { data: apiAnnotation } = GetAnnotationById(annotationId);

  useEffect(() => {
    const formAnnotation = form.getValues(FORM_ANNOTATIONS_BASE_KEY);

    const notFoundApiAnnotation = !apiAnnotation;
    const existsFormAnnotation = formAnnotation?.id;
    const isNotChanged =
      formAnnotation?.id !== apiAnnotation?.id ||
      apiAnnotation?.lastModification !== formAnnotation?.lastModification;

    if (isNotChanged && notFoundApiAnnotation && existsFormAnnotation) {
      form.setValue(FORM_ANNOTATIONS_BASE_KEY, DEFAULT_GEOJSON_ANNOTATION);
    }

    if (isNotChanged && !notFoundApiAnnotation) {
      form.setValue(FORM_ANNOTATIONS_BASE_KEY, {
        ...apiAnnotation,
        geoJson: JSON.parse(apiAnnotation.geoJson)
      });
    }
  }, [apiAnnotation, annotationId, form]);

  const { canEdit } = useEditPluginAuth(FORM_ANNOTATIONS_BASE_KEY);
  return (
    <div
      className="flex h-full w-full flex-col gap-3 py-4 text-Primary-600"
      style={{ height: "calc(100% - 120px)" }}
    >
      <Header />
      <Actions />
      <Input
        disabled={!canEdit}
        label="Título"
        {...form.register(FORM_ANNOTATIONS_BASE_KEY + ".title", {
          required: true
        })}
        className="w-full"
      />
      <Label>Descrição</Label>
      <Controller
        render={({ field }) => (
          <SuspenseQuill fallback={null}><ReactQuill
            {...field}
            readOnly={!canEdit}
            placeholder="Descreva um pouco das atividades exercidas"
            theme="snow"
            style={{
              minHeight: "100px",
              maxWidth: "100%",
              marginRight: "8px"
            }}
            modules={{
              toolbar: [
                [],
                ["bold", "italic", "underline", "strike"],
                [{ align: [] }],
                [{ list: "ordered" }, { list: "bullet" }],
                ["link"],
                ["clean"]
              ]
            }}
          /></SuspenseQuill>
        )}
        rules={{ required: true }}
        control={form.control}
        name={FORM_ANNOTATIONS_BASE_KEY + ".description"}
      />
    </div>
  );
}

Annotation.displayName = "Annotation";

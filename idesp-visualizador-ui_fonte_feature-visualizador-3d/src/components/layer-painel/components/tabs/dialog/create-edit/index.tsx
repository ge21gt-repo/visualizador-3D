import { Controller, useFormContext } from "react-hook-form";
import { Header } from "../header";
import { Input } from "../../../../../ui/input";
import { Button } from "../../../../../ui/button";
import { TiPinOutline } from "react-icons/ti";
import { PiMapPin } from "react-icons/pi";
import { BiTrash } from "react-icons/bi";
import { Label } from "../../../../../ui/label";
import { Dialogs, FORM_DIALOGS_BASE_KEY } from "..";
import { usePainel } from "../../../../hook";
import { IconsSelecto } from "./icons-selector";
import { lazy as lazyQuill, Suspense as SuspenseQuill } from "react";
// Quill carregado sob demanda (fora do bundle inicial)
const ReactQuill = lazyQuill(() => import("react-quill"));
import "react-quill/dist/quill.snow.css";
import { useQueryVariables } from "../../../../../../service/annotations/index.service";
import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { cn, uriBuilderByLocation } from "../../../../../../utils/cn";
import {
  CreateSaveDialog,
  DeleteDialog,
  EditDialog,
} from "../../../../../../service/dialogs/index.service";
import { FaDrawPolygon } from "react-icons/fa";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import LineSegment from "../../../../../../assets/Line-segment-white.svg";
import { useKc } from "../../../../../../service/auth/useKc";
import ColorPicker from "./color-picker";
import { IoColorPaletteOutline } from "react-icons/io5";

function PinSelector() {
  const { toggle } = usePainel();

  return (
    <Button
      className="rounded-none rounded-l-lg"
      tooltip="Escolher icone"
      onClick={() => toggle(IconsSelecto.displayName)}
    >
      <TiPinOutline size={18} />
    </Button>
  );
}
type GeometryType = "Point" | "LineString" | "Polygon";

const geomTypeMapping: { [key in GeometryType]: string } = {
  Point: "Ponto",
  LineString: "Linha",
  Polygon: "Polígono",
};

function LatLngSelector() {
  const form = useFormContext();
  const dialogId = useQueryVariables("dialogId");

  const geomType = form.watch("DialogGeomType");

  const selectPoint = () => {
    form.setValue(FORM_DIALOGS_BASE_KEY + ".activeSelectionPoint", geomType);
  };

  const setGeomType = (type: GeometryType) => {
    form.setValue("DialogGeomType", type);
  };

  useEffect(() => {
    form.setValue("DialogGeomType", "Polygon");
  }, []);

  const { mutate } = DeleteDialog();
  const canDelete = !!dialogId;
  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <Button
            className={cn("rounded-none text-xs")}
            tooltip="Escolha uma geometria"
          >
            {geomTypeMapping[geomType]}
          </Button>
        </DropdownMenu.Trigger>

        <DropdownMenu.Content className="z-50 rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5">
          <DropdownMenu.Item
            className="block w-full px-4 py-2 text-left text-xs text-gray-700 hover:bg-gray-100 "
            onSelect={() => setGeomType("Point")}
          >
            Ponto
          </DropdownMenu.Item>
          <DropdownMenu.Item
            className="block w-full px-4 py-2 text-left text-xs text-gray-700 hover:bg-gray-100"
            onSelect={() => setGeomType("LineString")}
          >
            Linha
          </DropdownMenu.Item>
          <DropdownMenu.Item
            className="block w-full px-4 py-2 text-left text-xs text-gray-700 hover:bg-gray-100"
            onSelect={() => setGeomType("Polygon")}
          >
            Polígono
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
      {geomType === "Point" && (
        <Button
          className={cn("rounded-none text-xs", !canDelete && "rounded-r-lg")}
          tooltip="Criar ponto"
          onClick={selectPoint}
        >
          <PiMapPin size={18} />
        </Button>
      )}
      {geomType === "Polygon" && (
        <Button
          className={cn("rounded-none text-xs", !canDelete && "rounded-r-lg")}
          onClick={selectPoint}
        >
          <FaDrawPolygon size={18} />
        </Button>
      )}
      {geomType === "LineString" && (
        <Button
          className={cn("rounded-none text-xs", !canDelete && "rounded-r-lg")}
          onClick={selectPoint}
        >
          <img src={LineSegment} sizes="18" alt="Line Segment" />
        </Button>
      )}
      {canDelete && (
        <Button
          onClick={() => mutate(dialogId)}
          className="rounded-none rounded-r-lg"
          tooltip="Excluir diálogo"
        >
          <BiTrash size={18} />
        </Button>
      )}
    </>
  );
}
function SaveDialog() {
  const location = useLocation();
  const navigate = useNavigate();
  const form = useFormContext();
  const { toggle } = usePainel();
  const dialogId = useQueryVariables("dialogId");
  const contextId = useQueryVariables("contexto")!;

  const { mutateAsync } = CreateSaveDialog();
  const mutateEdit = EditDialog();

  const save = useCallback(async () => {
    if (!form.trigger()) return;
    const values = form.getValues(FORM_DIALOGS_BASE_KEY);

    if (dialogId) {
      await mutateEdit.mutateAsync({
        ...values,
        id: dialogId,
        context: { id: contextId },
        geoJson: JSON.stringify(values.geoJson),
      });
      navigate(uriBuilderByLocation(location, { dialogId: null }));
      toggle(Dialogs.displayName);
    } else {
      await mutateAsync({
        ...values,
        id: dialogId,
        context: { id: contextId },
        geoJson: JSON.stringify(values.geoJson),
      });
      navigate(uriBuilderByLocation(location, { dialogId: null }));
      toggle(Dialogs.displayName);
    }
    form.setValue(FORM_DIALOGS_BASE_KEY, null);
  }, [dialogId, contextId, form, location, mutateAsync, navigate, toggle]);

  const cancel = () => {
    navigate(uriBuilderByLocation(location, { dialogId: null }));
    toggle(Dialogs.displayName);
    form.setValue(FORM_DIALOGS_BASE_KEY, DEFAULT_GEOJSON_DIALOG);
  };

  return (
    <>
      <Button
        className="rounded-none rounded-l-lg px-2 py-1 text-xs"
        onClick={save}
      >
        {dialogId ? "Salvar" : "Criar"}
      </Button>
      <Button
        className="rounded-none rounded-r-lg p-1 text-xs"
        onClick={cancel}
      >
        Cancelar
      </Button>
    </>
  );
}

function Actions() {
  const form = useFormContext();
  const contexto = useQueryVariables("contexto");
  const [showColorPicker, setShowColorPicker] = useState(false);
  const currentDialog = form.getValues(FORM_DIALOGS_BASE_KEY);
  const { hasResourceRole } = useKc();

  const isAdmin = hasResourceRole("ADMIN") || hasResourceRole("GESTOR");

  const isOtherContextDialog = currentDialog.contextId !== contexto;
  const isNewDialog = !currentDialog.id;
  const geomType = form.watch("DialogGeomType");

  const toggleColorPicker = () => {
    setShowColorPicker(!showColorPicker);
  };

  if (isAdmin && contexto && (isNewDialog || !isOtherContextDialog))
    return (
      <div className="items-top flex justify-between pr-2">
        <div className="flex flex-col">
          <div className="flex flex-row align-middle">
            {geomType === "Point" ? (
              <PinSelector />
            ) : (
              <Button
                className="rounded-none rounded-l-lg"
                tooltip="Escolher cor"
                onClick={toggleColorPicker}
              >
                <IoColorPaletteOutline size={18} />
              </Button>
            )}
            <LatLngSelector />
          </div>

          {showColorPicker && (
            <Controller
              render={({ field }) => (
                <ColorPicker color={field.value} onChange={field.onChange} />
              )}
              control={form.control}
              name={FORM_DIALOGS_BASE_KEY + ".geoJson.properties.color"}
            />
          )}
        </div>
        <div className="flex align-top">
          <SaveDialog />
        </div>
      </div>
    );

  return null;
}

export const DEFAULT_GEOJSON_DIALOG = {
  title: "",
  description: "",
  geoJson: {
    type: "Feature",
    properties: {
      color: "red",
      shape: "circle",
    },
    geometry: {
      type: "Point",
      coordinates: [0, 0],
    },
  },
};
export function Dialog() {
  const form = useFormContext();

  return (
    <div
      className="flex h-full w-full flex-col gap-3 py-4 text-Primary-600"
      style={{ height: "calc(100% - 120px)" }}
    >
      <Header />
      <Actions />

      <Input
        type="text"
        label="Titulo"
        {...form.register(FORM_DIALOGS_BASE_KEY + ".title")}
      />
      <Input
        type="text"
        label="Autor"
        {...form.register(FORM_DIALOGS_BASE_KEY + ".autor")}
      />
      <Input
        type="text"
        label="E-mail"
        {...form.register(FORM_DIALOGS_BASE_KEY + ".email")}
      />
      <Label>Descrição</Label>
      <Controller
        render={({ field }) => (
          <SuspenseQuill fallback={null}><ReactQuill
            {...field}
            placeholder="Descreva um pouco das atividades exercidas"
            theme="snow"
            style={{
              minHeight: "100px",
              maxWidth: "100%",
              marginRight: "8px",
            }}
            modules={{
              toolbar: [
                [],
                ["bold", "italic", "underline", "strike"],
                [{ align: [] }],
                [{ list: "ordered" }, { list: "bullet" }],
                ["link"],
                ["clean"],
              ],
            }}
          /></SuspenseQuill>
        )}
        rules={{ required: true }}
        control={form.control}
        name={FORM_DIALOGS_BASE_KEY + ".description"}
      />
    </div>
  );
}

Dialog.displayName = "Dialog";

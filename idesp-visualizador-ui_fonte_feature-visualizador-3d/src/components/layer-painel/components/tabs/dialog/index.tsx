import { useFormContext } from "react-hook-form";
import { Input } from "../../../../ui/input";
import { Button } from "../../../../ui/button";
import { Download, Plus } from "lucide-react";
import { usePainel } from "../../../hook";
import { Dialog, DEFAULT_GEOJSON_DIALOG } from "./create-edit";
import { PiFunnelLight } from "react-icons/pi";
import { useQueryVariables } from "../../../../../service/annotations/index.service";
import { uriBuilderByLocation } from "../../../../../utils/cn";
import { useLocation, useNavigate } from "react-router-dom";
import { Header } from "./header";
import { CardDialog } from "./card-dialog";
import {
  DialogType,
  GetDialogsByServices
} from "../../../../../service/dialogs/index.service";
import { useState } from "react";
import { DialogComment } from "./create-edit-comment";
import { toast } from "../../../../ui/toast/use-toast";
import { Tooltip } from "antd";
import { downloadGeoJson } from "./utils";
import { useKc } from "../../../../../service/auth/useKc";

export const FORM_DIALOGS_BASE_KEY = "dialogs";

function getAllDialogs(folders: []) {
  const layers = folders?.flatMap?.((folder: any) => folder.layers);
  const dialogs = layers
    .filter((l) => l.service.type === "dialogs")
    .map((l) => l.service);
  if (dialogs.length > 1) {
    toast({
      type: "foreground",
      content: "Só é permitido um serviço de diálogos por contexto"
    });
  }

  return dialogs;
}

export function Dialogs() {
  const contexto = useQueryVariables("contexto");
  const dialogId = useQueryVariables("dialogId");

  const { toggle } = usePainel();
  const form = useFormContext();
  const navigate = useNavigate();
  const location = useLocation();
  const { hasResourceRole } = useKc();

  const isAdmin = hasResourceRole("ADMIN") || hasResourceRole("GESTOR");

  const [selectedDialog, setSelectedDialog] = useState(null);

  const folders = form.watch("folders");

  const { data: allDialogs } = GetDialogsByServices(getAllDialogs(folders));
  const data = allDialogs?.flat()

  const filterDialogs = form.watch("filterDialogs");
  const dialogs = (data ?? [])
    .sort(
      (a, b) =>
        new Date(b.lastModification).getTime() -
        new Date(a.lastModification).getTime()
    )
    .filter((dialog: DialogType) => {
      if (dialogId && dialog.id === dialogId && selectedDialog?.id !== dialogId) {
        setSelectedDialog(dialog);
      }
      if (!filterDialogs) return true;
      return dialog.title
        .toLowerCase()
        .includes(filterDialogs?.toLowerCase?.());
    });

  const handleCardClick = (dialog) => {
    setSelectedDialog(dialog);
  };
  const canCreateOrEdit = isAdmin && contexto;

  return (
    <div
      className="flex h-full w-full flex-col gap-3 py-4 text-Primary-600"
      style={{ height: "calc(100% - 80px)" }}
    >
      <Header />
      <section className="flex h-full flex-col gap-2 pr-2">
        {!selectedDialog ? (
          <div className="flex w-full gap-2">
            <div className="w-full">
              <Input
                {...form.register("filterDialogs")}
                placeholder="Filtrar diálogos"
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
                  toggle(Dialog.displayName);
                  navigate(uriBuilderByLocation(location, { dialogId: null }));
                  form.setValue(FORM_DIALOGS_BASE_KEY, DEFAULT_GEOJSON_DIALOG);
                }}
              >
                <Plus size={18} />
              </Button>
            )}
            {isAdmin && (
              <Tooltip title="Baixar GeoJSON">
                <Button
                  disabled={!data?.length}
                  onClick={() => downloadGeoJson(data)}
                >
                  <Download size={18} />
                </Button>
              </Tooltip>
            )}
          </div>
        ) : null}
        {/* LISTA DE DIALOGOS */}
        <div className="">
          {!selectedDialog ? (
            dialogs?.map((dialog: DialogType) => (
              <CardDialog
                onClick={() => handleCardClick(dialog)}
                dialog={{
                  ...dialog
                }}
              />
            ))
          ) : (
            <DialogComment
              dialog={selectedDialog}
              onClose={() => {
                setSelectedDialog(null);
                navigate(uriBuilderByLocation(location, { dialogId: null }));
              }}
            />
          )}
        </div>
      </section>
    </div>
  );
}

Dialogs.displayName = "Dialogs";

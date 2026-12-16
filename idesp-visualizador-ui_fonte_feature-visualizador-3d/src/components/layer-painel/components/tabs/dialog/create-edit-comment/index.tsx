import { Button } from "../../../../../ui/button";
import {
  DeleteDialog,
  DialogType,
  GetCommentByDialog,
  PostComment,
  useQueryVariables,
} from "../../../../../../service/dialogs/index.service";
import { Controller, useForm, useFormContext } from "react-hook-form";
import { Comment } from "../comment";
import { useState } from "react";
import { Label } from "../../../../../ui/label";
import { lazy as lazyQuill, Suspense as SuspenseQuill } from "react";
// Quill carregado sob demanda (fora do bundle inicial)
const ReactQuill = lazyQuill(() => import("react-quill"));
import { Input } from "../../../../../ui/input";
import { toast } from "../../../../../ui/toast/use-toast";
import L from "leaflet";
import { useMap } from "../../../../../../store/mapContextStore";
import { usePainel } from "../../../../hook";
import { Dialog } from "../create-edit";
import { uriBuilderByLocation } from "../../../../../../utils/cn";
import { FORM_DIALOGS_BASE_KEY } from "..";
import { useLocation, useNavigate } from "react-router-dom";
import { useKc } from "../../../../../../service/auth/useKc";

const Actions = ({
  onClose,
  newComment,
  onDelete,
  onEdit,
}: {
  onClose: () => void;
  newComment: () => void;
  onDelete: () => void;
  onEdit: () => void;
}) => {
  const contexto = useQueryVariables("contexto");

  const { hasResourceRole } = useKc();

  const isAdmin = hasResourceRole("ADMIN") || hasResourceRole("GESTOR");
  if (isAdmin && contexto)
    return (
      <div className="my-1 flex items-center justify-between pr-2">
        <div className="">
          <Button className="rounded-none px-2 py-1 text-xs" onClick={onEdit}>
            Editar
          </Button>
          <Button className="rounded-none px-2 py-1 text-xs" onClick={onDelete}>
            Deletar
          </Button>
          <Button
            className="rounded-none rounded-r-lg px-2 py-1 text-xs"
            onClick={onClose}
          >
            Voltar
          </Button>
        </div>
        <div>
          <Button onClick={newComment} className="px-2 py-1 text-xs">
            Inserir Comentário
          </Button>
        </div>
      </div>
    );

  return null;
};

const CommentActions = ({
  onSubmit,
  onClose,
}: {
  onClose: () => void;
  onSubmit: () => void;
}) => {
  return (
    <div className="flex flex-row justify-end ">
      <Button onClick={onSubmit} className="rounded-none rounded-l-lg text-xs">
        Salvar
      </Button>
      <Button onClick={onClose} className="rounded-none rounded-r-lg text-xs">
        Voltar
      </Button>
    </div>
  );
};

export const DialogComment = ({
  dialog,
  onClose,
}: {
  dialog: DialogType;
  onClose?: () => void;
}) => {
  const lastModification = dialog ? new Date(dialog.lastModification) : null;
  const [selectNewComment, setSelectNewComment] = useState(false);
  const form = useFormContext();
  const { data } = dialog ? GetCommentByDialog(dialog.id) : { data: null };
  const { mutateAsync } = DeleteDialog();
  const { getUsername, getUserSub } = useKc();
  const { toggle } = usePainel();
  const navigate = useNavigate();
  const location = useLocation();
  const map = useMap();

  const handleEdit = () => {
    toggle(Dialog.displayName);
    navigate(uriBuilderByLocation(location, { dialogId: dialog.id }));
    form.setValue(FORM_DIALOGS_BASE_KEY + ".title", dialog.title);
    form.setValue(FORM_DIALOGS_BASE_KEY + ".autor", dialog.autor);
    form.setValue(FORM_DIALOGS_BASE_KEY + ".email", dialog.email);
    form.setValue(FORM_DIALOGS_BASE_KEY + ".description", dialog.description);
    form.setValue(
      FORM_DIALOGS_BASE_KEY + ".geoJson",
      JSON.parse(dialog.geoJson),
    );
  };

  const handleNewComment = () => {
    setSelectNewComment(!selectNewComment);
  };

  function formatDate(date: Date | null) {
    if (!date) return "";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    return `${day}/${month}/${year}, ${hours}:${minutes}:${seconds}`;
  }

  const handleDeleteDialog = () => {
    if (getUserSub() !== dialog.createdBy) {
      toast({
        type: "foreground",
        content: "Só é permitido ao criador deletar o diálogo",
        duration: 5000,
      });
      return;
    }
    mutateAsync(dialog.id).then(() => {
      onClose && onClose();
    });
  };

  const zoom = () => {
    if (!dialog) return;
    const geoJson = JSON.parse(dialog.geoJson);
    console.log(geoJson);
    const coordinates = geoJson.geometry.coordinates;

    if (geoJson.geometry.type === "Point") {
      const [lng, lat] = coordinates;
      map?.flyTo([lat, lng], 15); // Adjust the zoom level as needed
    } else if (
      geoJson.geometry.type === "LineString" ||
      geoJson.geometry.type === "Polygon"
    ) {
      const bounds = L.geoJSON(geoJson).getBounds();
      console.log("Flying to bounds:", bounds);
      map?.flyToBounds(bounds);
    }
  };

  const HeaderComment = ({ title }: { title?: string }) => {
    return (
      <div className="mb-2 flex w-full cursor-pointer flex-row justify-between rounded-sm bg-slate-300 p-2 text-sm font-semibold text-gray-800">
        <div className="w-full">{title}</div>
      </div>
    );
  };

  const NewComment = ({ onClose }: { onClose: () => void }) => {
    const { register, handleSubmit, reset, control } = useForm();
    const { mutateAsync } = PostComment();

    const onSubmit = (data: any) => {
      const comment = { ...data, dialog: { id: dialog.id } };
      mutateAsync(comment);
      reset();
      onClose();
    };

    return (
      <div>
        <CommentActions onSubmit={handleSubmit(onSubmit)} onClose={onClose} />
        <form className="space-y-4">
          <Input label="Autor" type="text" {...register("autor")} />
          <Input label="E-mail" type="text" {...register("email")} />
          <Label>Comentário</Label>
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
            control={control}
            name={"description"}
          />
        </form>
      </div>
    );
  };
  if (!dialog) return null;
  return (
    <div className="">
      {!selectNewComment ? (
        <>
          <div className="bg-[#f5f5f5]">
            <Actions
              onDelete={handleDeleteDialog}
              newComment={handleNewComment}
              onClose={onClose || (() => {})}
              onEdit={handleEdit}
            />
            <HeaderComment title={dialog?.title} />
            <div className="flex w-full flex-row justify-between p-2">
              <div className="flex  flex-col text-xs">
                <div>Autor: {dialog?.autor}</div>
                <div>Email: {dialog?.email}</div>
              </div>
              <div className="text-xs">
                Criado em: {formatDate(lastModification)}
              </div>
            </div>
            <div
              className="m-2 w-full p-2 text-left text-xs"
              dangerouslySetInnerHTML={{ __html: dialog?.description || "" }}
            ></div>
          </div>
          {data?.map((comment: any) => <Comment comment={comment} />)}
        </>
      ) : (
        <NewComment onClose={() => setSelectNewComment(false)} />
      )}
    </div>
  );
};

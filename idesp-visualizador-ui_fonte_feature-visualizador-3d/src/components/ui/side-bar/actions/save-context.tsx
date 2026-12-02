import FloppyDisk from "../../../../assets/floppy-disk.svg";
import { useMutation } from "@tanstack/react-query";
import { useForm, useFormContext } from "react-hook-form";
import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Modal, Popconfirm, Tooltip } from "antd";
import { httpClient } from "../../../../service/api";
import { Input } from "../../input";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "../../form";
import { GetContextInfo } from "../../../../service/context-map";
import { PiFloppyDisk } from "react-icons/pi";
import { useAuthHook } from "../../../../service/auth";
import { useCatalogS } from "../../../../store/catalogStore";
import { Checkbox } from "../../checkbox";
import { useKc } from "../../../../service/auth/useKc";
export const APPLICATION = import.meta.env.VITE_CONTEXT_APPLICATION;
export const CONTEXT_URL = import.meta.env.VITE_CONTEXT_URL;

export function createUrl(id?: string | null): string {
  const url = `${CONTEXT_URL}/api/contexto/${APPLICATION}`;

  if (id == null) return url;
  if (!id) return url;

  return url + "/" + id;
}

export function createBody(data: any, forceCreate = false) {
  if (forceCreate) {
    return {
      id: undefined,
      title: "Cópia - " + data.title,
      ...data
    };
  }
  return data;
}

function SaveContext({ data, forceCreate = false }: any) {
  const navigate = useNavigate();
  const location = useLocation();
  const contexto = useMemo(
    () => new URLSearchParams(location.search).get("contexto"),
    [location.search]
  );

  const url = createUrl(forceCreate ? null : contexto);
  const body = createBody(data, forceCreate);

  const create = async () => await httpClient.post(url, body);
  const update = async () =>
    await httpClient.put(url, { id: contexto, ...body });

  return useMutation({
    mutationKey: ["create-update-context", body],
    mutationFn: contexto && !forceCreate ? update : create,
    onSuccess({ data }) {
      Modal.success({
        content: "Contexto salvo com sucesso!",
        title: data.title
      });
      navigate("?contexto=" + data.id);
    },
    onError() {
      Modal.error({
        title: "Erro ao salvar o contexto!",
        content: data.id
      });
    }
  });
}

export const SaveContextBtn = () => {
  const form = useFormContext();
  const titleForm = useForm();
  const { hasResourceRole } = useKc();

  GetContextInfo({ form: titleForm });
  const catalog = useCatalogS();
  const data = {
    groups: [],
    def: false,
    ...titleForm.watch(),
    application: import.meta.env.VITE_CONTEXT_APPLICATION,
    context: JSON.stringify({ ...form.watch(), catalog: catalog, annotations: undefined, dialogs: undefined })
  };

  const save = SaveContext({
    data
  });
  const saveCopy = SaveContext({
    data,
    forceCreate: true
  });

  const location = useLocation();
  const contexto = useMemo(
    () => new URLSearchParams(location.search).get("contexto"),
    [location.search]
  );


  const handlePlugins = ["ADMIN", "GESTOR", "PUBLICADOR", "EDITOR"].some(
    (role) => hasResourceRole(role)
  );

  if (!handlePlugins && !hasResourceRole('I_CONTEXTOS_EDITAR_PROPRIEDADES_DO_MAPA')) return null;

  return (
    <Popconfirm
      placement="right"
      trigger={["hover"]}
      title={
        <>
          <FormField
            control={titleForm.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Titulo do contexto</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={titleForm.control}
            name="def"
            render={({ field }) => (
              <FormItem className="absolute top-2 right-2 py-2 flex gap-2 items-center">
                <FormControl>
                  <Tooltip title="Definir como template para novos contextos (novos mapas sincronizarão com este contexto)">
                    <Checkbox
                      {...field}
                      checked={titleForm.watch("def")}
                      onCheckedChange={(e) => titleForm.setValue("def", e)}
                    />
                  </Tooltip>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      }
      onConfirm={() => save.mutate()}
      onCancel={() => saveCopy.mutate()}
      showCancel={!!contexto}
      okText="Salvar"
      cancelText="Salvar cópia"
    >
      <button className="mb-2 flex justify-center rounded-md border-none bg-[#E9E6DD] p-1 outline-none hover:bg-[#DCD8CB]">
        <PiFloppyDisk size={20} color="gray" />
      </button>
    </Popconfirm>
  );
};

SaveContextBtn.pluginName = "Salvar contexto";

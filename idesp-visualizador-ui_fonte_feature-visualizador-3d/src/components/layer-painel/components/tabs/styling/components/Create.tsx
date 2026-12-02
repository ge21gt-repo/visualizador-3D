import { Button } from "../../../../../ui/button";
import { useFormContext } from "react-hook-form";
import { CREATE_STYLE, EDIT_STYLE, CHANGE_STYLE } from "../constants/steps";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "../../../../../ui/form";
import { Input } from "../../../../../ui/input";
import { StylingService } from "../service/service";
import { useLayer } from "../../../folder/hook";
import { STYLING_KEY } from "..";
import { useToast } from "../../../../../ui/toast/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import { Modal } from "antd";
import { useKc } from "../../../../../../service/auth/useKc";
import {
  UPLOAD_WORKSPACE,
  getExtension,
} from "../../../../../../service/geoserver-importer/index.service";
import {
  STYLE_EXTENSIONS,
  addStyleToLayer,
  describeStyleError,
  isUploadWorkspaceLayer,
  uploadStyle,
} from "../../../../../../service/geoserver-importer/style.service";

type UploadSldRequest = { file: File; name: string };

export function CreateStyle({ setStep }: { setStep: (step: string) => void }) {
  const { watch, setValue, control } = useFormContext();
  const { toast } = useToast();
  const stylingId = watch(STYLING_KEY);
  const service = watch(`${stylingId}.service`);
  const { data: layer } = useLayer(service);
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { isAuthenticaded } = useKc();
  // Quem libera a carga é o GeoServer (ROLE_UPLOAD do geoserver-client, que
  // todo usuário recebe pelas Default roles); o front só exige o login.
  const canUploadSld = isAuthenticaded;

  async function handleChange() {
    try {
      const newStyle = watch(`${stylingId}.options.newStyle`);
      const associated = await StylingService.associatedStyles(layer, service);
      await StylingService.create(layer, service, newStyle);
      await StylingService.createAssociationWithStyle({
        associated,
        newStyle,
        layer,
        service
      });
      setValue(`${stylingId}.options.styles`, newStyle.name);
      setStep(EDIT_STYLE);
      toast({
        title: "Estilo criado com sucesso",
        duration: 2000
      });
      setValue(`${stylingId}.options.newStyle`, {
        name: "",
        title: ""
      });
      queryClient.invalidateQueries({
        queryKey: ["styles"],
        exact: false,
        stale: false
      });
    } catch (e) {
      toast({
        title: "Erro ao criar estilo",
        duration: 2000,
        variant: "destructive"
      });
    }
  }

  /**
   * Publica o SLD na workspace de upload do GeoServer. Estilo de workspace só
   * serve para camadas da mesma workspace, então só associa nesse caso.
   */
  async function handleUploadSldCreate({ file, name }: UploadSldRequest) {
    await uploadStyle({ name, sld: await file.text() });
    if (!isUploadWorkspaceLayer(service)) return { name, associated: false };
    await addStyleToLayer(service.layerName.split(":")[1], name);
    return { name, associated: true };
  }

  const { mutate, isPending } = useMutation({
    mutationKey: ["create-style", { layer, service }],
    mutationFn: handleChange
  });

  const { mutate: mutateUpload, isPending: isPendingUpload } = useMutation({
    mutationKey: ["upload-style", { layer, service }],
    mutationFn: handleUploadSldCreate,
    onSuccess({ name, associated }) {
      if (associated) setValue(`${stylingId}.options.styles`, name);
      setValue(`${stylingId}.options.newStyle`, {
        name: "",
        title: ""
      });
      queryClient.invalidateQueries({
        queryKey: ["styles"],
        exact: false,
        stale: false
      });
      setStep(CHANGE_STYLE);
      Modal.success({
        title: "Estilo publicado com sucesso!",
        content: associated ? (
          <p>"{name}" foi adicionado aos estilos da camada e aplicado no mapa.</p>
        ) : (
          <p>
            "{name}" foi publicado na workspace "{UPLOAD_WORKSPACE}". Só camadas
            dessa workspace podem usá-lo.
          </p>
        )
      });
    },
    onError(error, { name }) {
      console.error("error", error);
      Modal.error({
        title: "Erro ao publicar o estilo!",
        content: (
          <p className="whitespace-pre-line">
            {describeStyleError(error, name)}
          </p>
        )
      });
    }
  });

  function openSldPicker() {
    if (!watch(`${stylingId}.options.newStyle.name`)) {
      toast({
        title: "Informe o nome do estilo antes de enviar o SLD",
        duration: 2000,
        variant: "destructive"
      });
      return;
    }
    fileInputRef.current?.click();
  }

  function handleFileInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!STYLE_EXTENSIONS.includes(getExtension(file.name))) {
      toast({
        title: "Envie um arquivo .sld",
        duration: 2000,
        variant: "destructive"
      });
      return;
    }
    mutateUpload({ file, name: watch(`${stylingId}.options.newStyle.name`) });
  }

  return (
    <>
      <FormField
        control={control}
        name={`${stylingId}.options.newStyle.name`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="flex gap-2">Nome</FormLabel>
            <FormControl>
              <Input
                {...field}
                onChange={(e) => {
                  const sanitizedName = e.target.value.replace(
                    /[^a-zA-Z0-9]/g,
                    "_"
                  );
                  setValue(`${stylingId}.options.newStyle.name`, sanitizedName);
                }}
                placeholder="Nome"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={`${stylingId}.options.newStyle.title`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="flex gap-2">Titulo</FormLabel>
            <FormControl>
              <Input {...field} placeholder="Titulo" />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <div className="flex gap-2 w-full">
        <Button className="w-full" disabled={isPending || isPendingUpload} onClick={() => mutate()}>
          Criar
        </Button>
        {canUploadSld && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept={STYLE_EXTENSIONS.join(",")}
              className="hidden"
              onChange={handleFileInputChange}
            />
            <Button
              disabled={isPending || isPendingUpload}
              onClick={openSldPicker}
            >
              Upload SLD
            </Button>
          </>
        )}
      </div>
    </>
  );
}

CreateStyle.displayName = CREATE_STYLE;

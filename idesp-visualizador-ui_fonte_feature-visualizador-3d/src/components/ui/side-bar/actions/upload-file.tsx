/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMutation } from "@tanstack/react-query";
import {
  ControllerRenderProps,
  FormProvider,
  UseFormReturn,
  useForm,
  useFormContext,
} from "react-hook-form";
import { useState } from "react";
import { Modal, Popconfirm, Tooltip } from "antd";
import { Input } from "../../input";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../../form";
import { ArrowUp } from "lucide-react";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { X } from "lucide-react";
import { makeLayer } from "../../../../service/mock/context-map";
import { ContextMapService } from "../../../../service/context-map";
import { PainelService, usePainel } from "../../../layer-painel/hook";
import { makePanTo } from "../../../layer-painel/components/folder/folder-item";
import { TabsBoard } from "../../../layer-painel/components/tabs";
import {
  UPLOAD_EXTENSIONS,
  UPLOAD_MAX_FILE_SIZE,
  UploadStage,
  UploadedLayer,
  describeHttpError,
  getExtension,
  hasUsableExtent,
  importVectorFile,
  makeUploadedLayerService,
} from "../../../../service/geoserver-importer/index.service";

type PublishRequest = {
  title?: string;
  name: string;
  file: File | null;
};

const getMbSize = (size: number) => parseInt((size / 1000000).toString());

const schema = yup.object().shape({
  title: yup
    .string()
    .optional()
    .max(80, "Título deve conter no máximo 80 caracteres"),
  name: yup
    .string()
    .required("Nome é obrigatório")
    .matches(/^[a-z_]/, "Nome deve começar com uma letra ou underline")
    .max(63, "Nome deve conter no máximo 63 caracteres"),
  file: yup
    .mixed<File>()
    .required("Arquivo é obrigatório")
    .test(
      "extension",
      "Envie um arquivo KML, KMZ ou shapefile compactado em .zip",
      (file) => !file || UPLOAD_EXTENSIONS.includes(getExtension(file.name)),
    )
    .test("size", "", function (file) {
      if (!file || file.size < UPLOAD_MAX_FILE_SIZE) return true;
      return this.createError({
        message: `${file.name} (${getMbSize(file.size)}MB) é muito grande, deve conter no máximo (${getMbSize(UPLOAD_MAX_FILE_SIZE)}MB)`,
      });
    }),
});

const defaultValues: PublishRequest = {
  title: "",
  name: "",
  file: null,
};

const STAGE_LABEL: Record<UploadStage, string> = {
  upload: "Enviando arquivo para o GeoServer...",
  prepare: "Lendo o arquivo...",
  import: "Importando os dados...",
};

const DEFAULT_FOLDER = "Default";

/** Coloca as camadas publicadas no topo da pasta "Default" do contexto aberto. */
function addLayersToContext(mapForm: UseFormReturn, layers: UploadedLayer[]) {
  const services = layers.map((layer) => makeUploadedLayerService(layer.name));
  const folders: any[] = mapForm.getValues("folders") ?? [];
  const defaultIndex = folders.findIndex(
    (folder) => folder?.title === DEFAULT_FOLDER,
  );
  const folderIndex =
    defaultIndex >= 0
      ? defaultIndex
      : new PainelService({ form: mapForm }).rootFolderIndex();
  const path = `folders.${folderIndex}.layers`;

  mapForm.setValue(path, [
    ...services.map(makeLayer),
    ...(mapForm.getValues(path) ?? []),
  ]);

  ContextMapService.getService(services[0] as any)
    .then((layer: any) => {
      if (!hasUsableExtent(layer?.["EX_GeographicBoundingBox"])) return;
      const [pan] = makePanTo(layer, "map", mapForm) as any;
      pan?.onClick?.();
    })
    .catch(() => {
      /* sem extensão conhecida o mapa só não se move */
    });
}

function PublishGeoserver(
  mapForm: UseFormReturn,
  onStage: (stage?: UploadStage) => void,
) {
  const { toggle } = usePainel();

  return useMutation({
    mutationKey: ["upload-vetor"],
    mutationFn: ({ file, name, title }: PublishRequest) =>
      importVectorFile({ file: file!, name, title }, onStage),
    onSuccess(layers) {
      addLayersToContext(mapForm, layers);
      toggle(TabsBoard.displayName, true);
      Modal.success({
        title: "Camada publicada com sucesso!",
        content: (
          <>
            <p>{layers.map((layer) => layer.title).join(", ")}</p>
            <p>
              Adicionada à pasta "{DEFAULT_FOLDER}" do contexto. Salve o
              contexto para mantê-la.
            </p>
          </>
        ),
      });
    },
    onError(error) {
      console.error("error", error);
      Modal.error({
        title: "Erro ao publicar!",
        content: (
          <p className="whitespace-pre-line">{describeHttpError(error)}</p>
        ),
      });
    },
    onSettled() {
      onStage(undefined);
    },
  });
}

export const Component = ({ mapForm }: { mapForm: UseFormReturn }) => {
  const [isOpen, setOpen] = useState(false);
  const [stage, setStage] = useState<UploadStage>();
  // O input de arquivo não é controlado; trocar a key limpa o nome exibido.
  const [fileInputKey, setFileInputKey] = useState(0);

  const form = useFormContext<PublishRequest>();

  const save = PublishGeoserver(mapForm, setStage);

  const acept = UPLOAD_EXTENSIONS.join(",");

  const preventUnsanitized =
    (
      field: ControllerRenderProps<PublishRequest, "name">,
    ): React.ChangeEventHandler<HTMLInputElement> =>
    (event) => {
      event.target.value = event.target.value
        .replace(/[^a-zA-Z0-9_]+/g, "")
        .toLowerCase();
      field.onChange(event);
    };

  const publish = async () => {
    setOpen(true);
    const isValid = await form.trigger();
    if (!isValid) return;
    try {
      await save.mutateAsync(form.getValues());
      form.reset(defaultValues);
      setFileInputKey((key) => key + 1);
      setOpen(false);
    } catch {
      /* o erro já foi exibido no onError */
    }
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <Popconfirm
      open={isOpen}
      placement="right"
      trigger={["click"]}
      title={
        <>
          <div className="flex flex-row justify-between">
            <FormLabel>Titulo</FormLabel>
            <div>
              <button
                className="absolute right-4 top-3 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2  data-[state=open]:bg-accent data-[state=open]:text-muted-foreground"
                onClick={handleClose}
                style={{ border: "none", boxShadow: "none" }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <Tooltip
                  title={`Somente letras, números e o caracter underline "_" são
                  permitidos.`}
                  placement="right"
                >
                  {" "}
                  <FormLabel>Nome</FormLabel>
                </Tooltip>

                <FormControl>
                  <Input {...field} onChange={preventUnsanitized(field)} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="file"
            render={({ field }) => (
              <FormItem>
                <FormLabel>(KML, KMZ, Shapefile)</FormLabel>
                <FormControl>
                  <Tooltip
                    title="Permitido arquivos do tipo KML, KMZ e Shapefile compactado em formato .zip de até 50MB. O tipo de geometria é identificado pelo próprio arquivo."
                    placement="top"
                  >
                    <Input
                      key={fileInputKey}
                      type="file"
                      onChange={(e: any) => {
                        field.onChange(e.target.files?.[0] ?? null);
                        form.trigger("file");
                      }}
                      accept={acept}
                    />
                  </Tooltip>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {stage && (
            <p className="mt-2 text-xs text-muted-foreground">
              {STAGE_LABEL[stage]}
            </p>
          )}
        </>
      }
      onConfirm={publish}
      showCancel={false}
      okText="Publicar"
      okButtonProps={{ loading: save.isPending }}
    >
      <Tooltip title="Upload Vetor" placement="right">
        <button
          onClick={() => setOpen(!isOpen)}
          className="mb-2 flex justify-center rounded-md border-none bg-[#E9E6DD] p-1 outline-none hover:bg-[#DCD8CB]"
        >
          <ArrowUp size={20} color="gray" />
        </button>
      </Tooltip>
    </Popconfirm>
  );
};

export const UploadGeoserverLayer = () => {
  const mapForm = useFormContext();
  const form = useForm<PublishRequest>({
    resolver: yupResolver(schema) as any,
    defaultValues,
  });

  return (
    <FormProvider {...form}>
      <Component mapForm={mapForm} />
    </FormProvider>
  );
};

UploadGeoserverLayer.pluginName = "Upload Vetor";

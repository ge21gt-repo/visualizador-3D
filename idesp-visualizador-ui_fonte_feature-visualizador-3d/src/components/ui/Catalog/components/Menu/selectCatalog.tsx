/* eslint-disable @typescript-eslint/no-explicit-any */
import { Button, Modal, Select as AntdSelect, Alert } from "antd";
import { PlusCircleOutlined } from "@ant-design/icons";
import { useState, useEffect, useCallback } from "react";
import {
  useForm,
  SubmitHandler,
  useFormContext,
  UseFormReturn
} from "react-hook-form";
import {
  Catalog,
  useCatalogActions,
  useCatalogS
} from "../../../../../store/catalogStore";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "../../../form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "../../../select";
import { cn } from "../../../../../utils/cn";
import { Input } from "../../../input";
import { Checkbox } from "../../../checkbox";
import { Pencil } from "lucide-react";
import { httpClient } from "../../../../../service/api";
import { CONTEXT_URL } from "../../../side-bar/actions/save-context";
import { PainelService } from "../../../../layer-painel/hook";

const THREE_D_UPLOAD_URL = `${CONTEXT_URL}/api/upload/layer3d`;

// Mesmo padrão de sanitização do "Upload Vetor" (upload-file.tsx) — o backend
// usa esse nome como identificador único da camada 3D.
function sanitizeName(input: string): string {
  return input.replace(/[^a-zA-Z0-9_]+/g, "_").toLowerCase();
}

type FormValues = {
  catalogName: string;
  catalogHref: string;
  catalogType: "csw" | "ows" | "drawer-ge-wfs" | "3d";
  catalogUrl: string;
  activeCatalog: boolean;
  editingIndex?: number;
  username?: string;
  password?: string;
  file?: File | null;
  heightAttribute?: string;
  defaultHeightMeters?: string;
  zoomControl?: boolean;
};

const emptyValues: Partial<FormValues> = {
  catalogName: "",
  catalogType: "csw",
  catalogUrl: "",
  catalogHref: "",
  editingIndex: undefined,
  username: "",
  password: "",
  file: null,
  heightAttribute: "",
  defaultHeightMeters: "",
  zoomControl: false
};

export function SelectCatalog({
  parentForm
}: {
  // Form da árvore de camadas real (folders.*.layers) — o painel "Camadas"
  // lê dela. É diferente do useFormContext() daqui de dentro, que resolve
  // pro FormProvider local de busca (ver Catalog/index.tsx), então não dá
  // pra usar addNewLayer com esse context sem a camada nunca aparecer.
  parentForm: UseFormReturn<any>;
}) {
  const form = useForm<FormValues>({
    defaultValues: {
      catalogType: "csw"
    }
  });
  const { register, handleSubmit, setValue } = form;
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const { setCatalog } = useCatalogActions();
  //const catalogState = useCatalogS();
  const catalog = useCatalogS();
  useEffect(() => {
    // customm register input will not be impatced by unmount
    register("catalogName", { required: true });
    register("catalogUrl");
  }, [register]);

  const resetForm = () => {
    Object.entries(emptyValues).forEach(([key, value]) =>
      setValue(key as keyof FormValues, value as never)
    );
  };

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    if (!data.catalogName || !data.catalogType) {
      setIsModalVisible(false);
      return;
    }

    if (data.catalogType === "3d") {
      if (!data.file) {
        form.setError("file", { message: "Arquivo é obrigatório" });
        return;
      }

      setIsUploading(true);
      try {
        const formData = new FormData();
        formData.append(
          "json",
          JSON.stringify({
            name: sanitizeName(data.catalogName),
            title: data.catalogName,
            heightAttribute: data.heightAttribute || undefined,
            defaultHeightMeters: data.defaultHeightMeters
              ? Number(data.defaultHeightMeters)
              : undefined
          })
        );
        formData.append("file", data.file as unknown as File);

        const { data: uploaded } = await httpClient.post(
          THREE_D_UPLOAD_URL,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );

        const geojsonUrl = `${THREE_D_UPLOAD_URL}/${uploaded.id}`;
        const newCatalog: Catalog[] = [
          ...catalog,
          {
            id: catalog.length + 1,
            title: data.catalogName,
            type: "3d",
            url: geojsonUrl,
            active: false
          }
        ];
        setCatalog(newCatalog);

        // Diferente de CSW/OWS/SIMM (um catálogo pra "navegar" e escolher
        // camadas depois), um upload 3D já É a camada — não faz sentido
        // pedir pro regente procurar o que ele acabou de enviar. Entra
        // direto no mapa.
        if (parentForm) {
          new PainelService({ form: parentForm }).addNewLayer({
            type: "3d",
            id: uploaded.id,
            // FolderItem exibe o nome da camada a partir de service.name
            // (não service.title) — sem isso o painel "Camadas" mostra em
            // branco.
            name: data.catalogName,
            title: data.catalogName,
            url: geojsonUrl
          });
        }

        Modal.success({
          title: "Edificações 3D carregadas",
          content: `${uploaded.buildingCount} edificações carregadas` +
            (uploaded.skippedFeatureCount
              ? ` (${uploaded.skippedFeatureCount} feições ignoradas).`
              : ".") +
            ` Altura: ${uploaded.heightSource}.`
        });
      } catch (error: any) {
        Modal.error({
          title: "Erro ao enviar edificações 3D",
          content:
            error?.response?.data?.message ||
            "Não foi possível processar o arquivo. Verifique o formato e tente novamente."
        });
        return;
      } finally {
        setIsUploading(false);
      }

      resetForm();
      setIsModalVisible(false);
      return;
    }

    if (!data.catalogUrl) {
      setIsModalVisible(false);
      return;
    }

    let newCatalog: Catalog[];

    if (data.editingIndex !== undefined) {
      newCatalog = catalog.map((c, index) => {
        if (index === data.editingIndex) {
          return {
            ...c,
            href: data.catalogHref,
            title: data.catalogName,
            type: data.catalogType,
            username: data.username,
            password: data.password,
            url: data.catalogUrl,
            zoomControl: data.zoomControl
          };
        }
        return c;
      });
    } else {
      newCatalog = [
        ...catalog.map((c) => ({ ...c, active: false })),
        {
          id: catalog.length + 1,
          title: data.catalogName,
          type: data.catalogType,
          href: data.catalogHref,
          url: data.catalogUrl,
          username: data.username,
          password: data.password,
          zoomControl: data.zoomControl,
          active: true
        }
      ];
    }

    setCatalog(newCatalog);
    resetForm();
    setIsModalVisible(false);
  };

  const showModal = () => {
    setIsModalVisible(true);
  };

  const openEdit = (catalog: any, editingIndex: number) => {
    form.reset({
      ...catalog,
      catalogName: catalog.title,
      catalogType: catalog.type,
      catalogHref: catalog.href,
      catalogUrl: catalog.url,
      zoomControl: !!catalog.zoomControl,
      editingIndex
    });
    setIsModalVisible(true);
  };

  const options = catalog.map((item, editingIndex) => ({
    key: item.title,
    label: (
      <div className="flex justify-between">
        {item.title}
        <Pencil
          className="hover:bg-slate-200 p-1 rounded-md"
          onClick={() => openEdit(item, editingIndex)}
        />
      </div>
    ),
    value: item.url
  }));

  const remove = useCallback(() => {
    const removed = catalog.filter(
      (_, index) => index !== form.watch("editingIndex")
    );
    if (removed.length === 0) return;

    setCatalog(
      removed.map((item, index) =>
        index === 0 ? { ...item, active: true } : item
      )
    );

    setIsModalVisible(false);
  }, [catalog, form, setCatalog]);

  const { setValue: setCtxValue } = useFormContext();

  const handleActive = (title: { key: string }) => {
    setCtxValue("search", "");
    setCatalog(
      catalog.map((item) =>
        item.title === title.key
          ? { ...item, active: true }
          : { ...item, active: false }
      )
    );
  };

  const changeCatalog: any = (_: unknown, label: { key: string }) =>
    handleActive(label);

  const editing = form.watch("editingIndex") !== undefined;

  const catalogType = form.watch("catalogType");
  const isOws = catalogType === "ows";
  const is3d = catalogType === "3d";

  const zoomControl = form.watch("zoomControl");

  return (
    <div className="flex flex-col gap-y-2">
      <label
        className="text-base font-semibold text-Neutral-700"
        htmlFor="select"
      >
        Catálogo ativo:
      </label>
      <div className="flex w-full gap-2 text-Neutral-600">
        <AntdSelect
          className="w-full max-w-[20rem]"
          options={options}
          value={catalog.find((item) => item.active)?.title || ""}
          onChange={changeCatalog}
        />

        <Button
          title="Adicionar catálogo"
          onClick={showModal}
          type="link"
          className="flex items-center"
        >
          <PlusCircleOutlined style={{ fontSize: "1.3rem", color: "grey" }} />
        </Button>
        <Modal
          title={(editing ? "Editar" : "Criar") + " Catálogo"}
          open={isModalVisible}
          onCancel={() => {
            resetForm();
            setIsModalVisible(false);
          }}
          centered
          footer={null}
        >
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-2"
          >
            <FormField
              control={form.control}
              name="catalogName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex gap-2">Nome do catálogo</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Nome do catálogo" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="catalogType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex gap-2">Tipo</FormLabel>
                  <FormControl>
                    <Select
                      {...field}
                      onValueChange={(value: FormValues["catalogType"]) => {
                        form.setValue("catalogType", value);
                        // catalogUrl não se aplica ao tipo 3D (a URL real vem
                        // do backend depois do upload) — preenche um
                        // placeholder só pra não travar a validação existente.
                        if (value === "3d") {
                          form.setValue("catalogUrl", "upload-3d");
                        }
                      }}
                    >
                      <SelectTrigger className={cn("w-full")}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent style={{ zIndex: 9996 }}>
                        <SelectItem value="csw">CSW</SelectItem>
                        <SelectItem value="ows">OWS</SelectItem>
                        <SelectItem value="drawer-ge-wfs">
                          SIMM Drawer Service
                        </SelectItem>
                        <SelectItem value="3d">3D</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {!is3d && (
              <>
                <FormField
                  control={form.control}
                  name="catalogUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex gap-2">URL</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="URL" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="catalogHref"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex gap-2">
                        Link para a página
                      </FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="URL" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="zoomControl"
                  render={({ field }) => (
                    <FormItem className="flex gap-2 items-center">
                      <FormControl>
                        <Checkbox
                          name={field.name}
                          ref={field.ref}
                          checked={zoomControl}
                          onCheckedChange={(checked) =>
                            form.setValue("zoomControl", checked === true)
                          }
                        />
                      </FormControl>
                      <FormLabel className="flex gap-2 !mt-0">
                        Controle de escala
                      </FormLabel>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {zoomControl && (
                  <Alert
                    message="Camadas possuem restrições de escala."
                    type="warning"
                  />
                )}
              </>
            )}

            {isOws && (
              <>
                <Alert
                  message="Essa credencial está sendo usada apenas para o plugin de estilização das camadas"
                  type="warning"
                />
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex gap-2">Usuário</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Usuário" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex gap-2">Senha</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Password"
                          type="password"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}

            {is3d && (
              <>
                <Alert
                  message="Envie um Shapefile (.zip), GeoJSON, KML/KMZ com os polígonos das edificações, ou uma nuvem de pontos LiDAR (.laz) classificada — os contornos são extraídos automaticamente. A altura é detectada automaticamente (atributos como 'altura', 'height', 'cota') ou calculada a partir da nuvem de pontos."
                  type="info"
                />
                <FormField
                  control={form.control}
                  name="file"
                  render={() => (
                    <FormItem>
                      <FormLabel className="flex gap-2">
                        Arquivo (.zip, .geojson, .kml, .kmz, .laz)
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="file"
                          accept=".zip,.geojson,.json,.kml,.kmz,.laz"
                          onChange={(e: any) =>
                            form.setValue(
                              "file",
                              e.target.files?.[0] ?? null
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="heightAttribute"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex gap-2">
                        Atributo de altura (opcional)
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="ex.: altura — deixe em branco pra detectar automaticamente"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="defaultHeightMeters"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex gap-2">
                        Altura padrão em metros (opcional)
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          placeholder="Usada só nas edificações sem o atributo de altura"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}

            <div className="flex justify-end gap-2">
              {editing && <Button onClick={remove}>Excluir</Button>}
              <Button htmlType="submit" loading={isUploading} disabled={isUploading}>
                {isUploading ? "Enviando..." : editing ? "Salvar" : "Criar"}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
}

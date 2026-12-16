import { FaDrawPolygon, FaMapMarkerAlt, FaTextHeight } from "react-icons/fa";
import { Button } from "../../../../../../ui/button";
import { MdOutlinePolyline } from "react-icons/md";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import { EDIT_STYLE } from "../../constants/steps";

// Editor de codigo carregado sob demanda (refractor/prism ~800 KB fora do bundle inicial)
const CodeEditor = lazy(() => import("@uiw/react-textarea-code-editor"));
import { OPTIONS } from "../../constants/styles";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { StylingService } from "../../service/service";
import { useLayer } from "../../../../folder/hook";
import { SldComponentEditor } from "./SldComponentEditor";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "../../../../../../ui/toast/use-toast";
import { Popconfirm, Tooltip } from "antd";
import { usePainel } from "../../../../../hook";

export const STYLING_KEY = "STYLING_KEY";

const typeEditing = {
  CODE: "CODE",
  APP: "APP"
};

export function EditStyle() {
  const [type, setType] = useState(typeEditing.APP);
  const { watch, setValue, getValues, control } = useFormContext();
  const { toggleSub } = usePainel();
  const stylingId = watch(STYLING_KEY);
  const service = watch(`${stylingId}.service`);
  const { data: layer } = useLayer(service);

  const sldName = watch(`${stylingId}.options.styles`);
  const { toast } = useToast();

  async function handleChange() {
    let sld = getValues(`${stylingId}.options.currentSld`);
    if (type === typeEditing.APP) {
      const sldObj = getValues(`${stylingId}.options.currentSldObj`);
      if (sldObj) {
        sldObj["?xml"]["$version"] = "1.0";
        sld = StylingService.toSld(sldObj);
      }
    }
    const style = getValues(`${stylingId}.options.currentSldInfo`);
    console.log(sld);

    //formata xml
    let transformedXml = sld;

    // 1. Mudar a versão para 1.0.0
    transformedXml = transformedXml.replace(/version="1\.1\.0"/, 'version="1.0.0"');

    // 2. Remover "xmlns:se="http://www.opengis.net/se""
    transformedXml = transformedXml.replace(/xmlns:se="http:\/\/www\.opengis\.net\/se"/, '');

    // 3. Remover todos os prefixos "se:"
    transformedXml = transformedXml.replace(/se:/g, '');

    // 4. Substituir "SvgParameter" por "CssParameter"
    transformedXml = transformedXml.replace(/SvgParameter/g, 'CssParameter');

    // 5. Mudar a versão do schemaLocation para 1.0.0
    transformedXml = transformedXml.replace(/http:\/\/schemas\.opengis\.net\/sld\/1\.1\.0\/StyledLayerDescriptor\.xsd/, 'http://schemas.opengis.net/sld/1.0.0/StyledLayerDescriptor.xsd');

    // Remove espaços extras
    transformedXml = transformedXml.replace(/\s\s+/g, ' ');
    sld = transformedXml;
    console.log('xml formatado', sld);
    
    await StylingService.update(layer, sld, style, service);
    toast({
      title: "Estilo atualizado com sucesso",
      duration: 2000
    });
    setTimeout(() => {
      setValue(`${stylingId}.options.bkpSld`, sld);
      setValue(`${stylingId}.options.time`, Date.now());
    }, 1000);
  }

  const { mutate, isPending } = useMutation({
    mutationKey: ["update-style", { layer, service }],
    mutationFn: handleChange
  });

  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleUploadSld(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setValue(`${stylingId}.options.currentSld`, content);
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  useEffect(() => {
    setLoading(true);
    StylingService.getStyleInfo(layer, service, sldName)
      .then(async (style) => {
        if (!style) {
          throw new Error("Estilo não encontrado");
        }

        await StylingService.getSld(service, style).then((sld) => {
          setValue(`${stylingId}.options.bkpSld`, sld);
          setValue(`${stylingId}.options.currentSld`, sld);
          setValue(`${stylingId}.options.currentSldInfo`, style);
        });
      })
      .catch((error) => {
        console.error("Erro ao carregar o estilo:", error);
        toast({
          title: "Erro ao carregar o estilo",
          description: error.message,
          duration: 2000,
          variant: "destructive"
        });
        toggleSub(false as any);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [layer, service, sldName, type]);

  const changeView = () =>
    setType((old) =>
      typeEditing.CODE === old ? typeEditing.APP : typeEditing.CODE
    );

  const { append } = useFieldArray({
    control,
    name: `${stylingId}.options.currentSldObj.StyledLayerDescriptor.NamedLayer.UserStyle.FeatureTypeStyle.Rule`
  });

  if (loading) {
    return <div>Carregando...</div>;
  }

  return (
    <div className="flex flex-col h-full mb-4 overflow-auto">
      <div className="flex w-full justify-between">
        {type === typeEditing.CODE ? (
          <Button onClick={changeView} variant="link">
            Editor em Componentes
          </Button>
        ) : (
          <Popconfirm
            title="Alterar o tipo de edição irá descartar as alterações. Deseja continuar?"
            placement="left"
            okText="Sim, mude para o editor em código"
            cancelText="Não, continue no editor em componentes"
            onConfirm={changeView}
          >
            <Button variant="link">Visualizador em Código</Button>
          </Popconfirm>
        )}

        {type === typeEditing.APP && (
          <div className="flex items-center gap-2 pr-2">
            <Tooltip title="Regra de Marcador">
              <FaMapMarkerAlt
                size={24}
                className="cursor-pointer"
                onClick={() => append(OPTIONS.POINT.rule)}
              />
            </Tooltip>
            <Tooltip title="Regra de Linha">
              <MdOutlinePolyline
                size={24}
                className="cursor-pointer"
                onClick={() => append(OPTIONS.LINE.rule)}
              />
            </Tooltip>
            <Tooltip title="Regra de Polígono">
              <FaDrawPolygon
                size={24}
                className="cursor-pointer"
                onClick={() => append(OPTIONS.POLYGON.rule)}
              />
            </Tooltip>
            <Tooltip title="Regra de Rótulo">
              <FaTextHeight
                size={24}
                className="cursor-pointer"
                onClick={() => append(OPTIONS.TEXT.rule)}
              />
            </Tooltip>
          </div>
        )}
      </div>
      <hr />
      <div className="w-full">
        {type === typeEditing.CODE ? (
          <Controller
            name={`${stylingId}.options.currentSld`}
            control={control}
            render={({ field }) => (
              <Suspense fallback={null}>
              <CodeEditor
                {...field}
                language="xml"
                placeholder="Please enter xml style."
                style={{
                  backgroundColor: "#f5f5f5",
                  fontFamily:
                    "ui-monospace,SFMono-Regular,SF Mono,Consolas,Liberation Mono,Menlo,monospace"
                }}
              />
              </Suspense>
            )}
          />
        ) : (
          <SldComponentEditor onClose={() => setType(typeEditing.CODE)} />
        )}
      </div>
      <div className="flex gap-2">
        <Button disabled={isPending} onClick={() => mutate()}>
          Salvar
        </Button>
        {type === typeEditing.CODE && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept=".sld"
              className="hidden"
              onChange={handleUploadSld}
            />
            <Button disabled={isPending} onClick={() => fileInputRef.current?.click()}>
              Upload SLD
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

EditStyle.displayName = EDIT_STYLE;

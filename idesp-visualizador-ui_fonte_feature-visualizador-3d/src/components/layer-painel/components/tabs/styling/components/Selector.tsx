import { useForm, useFormContext } from "react-hook-form";
import { CHANGE_STYLE } from "../constants/steps";
import { STYLING_KEY } from "..";
import { useLayer } from "../../../folder/hook";
import { SLDImage } from "../assets/sld";
import { cn } from "../../../../../../utils/cn";
import { useQuery } from "@tanstack/react-query";
import { StylingService } from "../service/service";
import { Input } from "../../../../../ui/input";
import { Tooltip } from "antd";

type TStyle = {
  href: string;
  workspace: string;
  name: string;
};

export function SelectStyle() {
  const form = useForm();
  const { watch, setValue, getValues } = useFormContext();

  const stylingId = watch(STYLING_KEY);
  const service = watch(`${stylingId}.service`);
  const selectedStyle = watch(`${stylingId}.options.styles`);

  const { data } = useLayer(service);

  const { data: stylings, isLoading } = useQuery({
    queryKey: ["styles", { stylingId, data }],
    queryFn: async () =>
      data ? await StylingService.associatedStyles(data, service) : null
  });

  const { data: allStylings, isLoading: isAllStylingsLoading } = useQuery({
    queryKey: ["styles", service],
    queryFn: async () =>
      data ? await StylingService.styleInfo(data, service) : null
  });

  const listStyles = Array.isArray(stylings?.layer?.styles?.style)
    ? stylings?.layer?.styles?.style
    : stylings?.layer?.styles?.style
      ? [stylings.layer.styles.style]
      : null;

  const defaulStyle = stylings?.layer?.defaultStyle
    ? [stylings.layer.defaultStyle]
    : null;

  const allStyles = (Array.isArray(allStylings?.styles?.style)
    ? allStylings?.styles?.style
    : allStylings?.styles?.style
      ? [allStylings.styles.style]
      : []) as Array<TStyle>;

  const styles: Array<TStyle> = listStyles ?? defaulStyle ?? [];

  const handle = (style: TStyle) => {
    return () => {
      const oldValue = getValues(`${stylingId}.options.styles`);
      const value = oldValue === style.name ? "" : style.name;
      setValue(`${stylingId}.options.styles`, value);
    };
  };

  const filterBySearch = (style: TStyle) => {
    const search = form.watch("filterStyles")?.toLowerCase() ?? "";
    return style.name.toLowerCase().includes(search);
  };

  if (isLoading || isAllStylingsLoading) {
    return <div>Carregando...</div>;
  }

  return (
    <div className="w-full h-full gap-2 flex flex-col overflow-auto">
      <Input placeholder="Filtrar estilos" {...form.register("filterStyles")} />
      {!!styles?.length && (
        <h1 className="text-Primary-600 font-bold my-4">Estilos associados</h1>
      )}
      {styles?.filter?.(filterBySearch)?.map?.((style) => (
        <div
          className={cn(
            "flex w-full shadow-md hover:shadow-lg cursor-pointer",
            selectedStyle === style?.name ? "bg-Primary-100" : ""
          )}
          onClick={handle(style)}
        >
          <SLDImage />
          <div className="p-2 overflow-hidden">
            <Tooltip title={style?.name} placement="top">
              <h1 className="font-bold">{style?.name}</h1>
            </Tooltip>
          </div>
        </div>
      ))}
      {!!allStyles?.length && (
        <>
          <hr className="my-4" />
          <h1 className="text-Primary-600 font-bold mb-4">Todos os estilos</h1>
        </>
      )}
      {allStyles?.filter?.(filterBySearch)?.map?.((style) => (
        <div
          className={cn(
            "flex w-full shadow-md hover:shadow-lg cursor-pointer",
            selectedStyle === style?.name ? "bg-Primary-100" : ""
          )}
          onClick={handle(style as TStyle)}
        >
          <SLDImage />
          <div className="p-2 overflow-hidden">
            <Tooltip title={style?.name} placement="top">
              <h1 className="font-bold">{style?.name}</h1>
            </Tooltip>
          </div>
        </div>
      ))}
    </div>
  );
}

SelectStyle.displayName = CHANGE_STYLE;

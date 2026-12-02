import { useFormContext } from "react-hook-form";
import { AutoAccordion } from "../../../../../../ui/accordion";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "../../../../../../ui/form";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "../../../../../../ui/select";
import { useEffect, useMemo, useState } from "react";
import { Input } from "../../../../../../ui/input";
import { useLayer } from "../../../../folder/hook";
import { useQuery } from "@tanstack/react-query";
import { StylingService } from "../../service/service";
import { STYLING_KEY } from ".";
import debounce from "debounce";

type IConfig = {
  label: string;
  getName: (name: string, props: any, indexs: any) => string;
  type?: "color" | "text" | "number" | "fetch";
  max?: number;
  min?: number;
  select?: { label: string; value: string }[];
  slider?: {
    unit: string;
    min: number;
    max: number;
  };
};

const makeFontId = (name: string, props: any, fontIndexs: any) =>
  `${props.rulesKey}.${props?.symbolizer ?? "TextSymbolizer"}.Font.CssParameter.${fontIndexs[name]}`;

const makeColorId = (name: string, props: any, colorIndexs: any) =>
  `${props.rulesKey}.${props?.symbolizer ?? "TextSymbolizer"}.Fill.CssParameter.${colorIndexs[name]}`;

const config: Record<string, IConfig> = {
  fill: {
    getName: makeColorId,
    label: "Cor de Preenchimento",
    type: "color"
  },
  "font-family": {
    getName: makeFontId,
    label: "Fonte",
    type: "fetch"
  },
  "font-size": {
    getName: makeFontId,
    label: "Tamanho da fonte",
    slider: {
      unit: "px",
      min: 0,
      max: 40
    }
  },
  "font-style": {
    getName: makeFontId,
    label: "Estilo de fonte",
    select: [
      { label: "Normal", value: "normal" },
      { label: "Itálico", value: "italic" }
    ]
  },
  "font-weight": {
    getName: makeFontId,
    label: "Espessura da fonte",
    select: [
      { label: "Normal", value: "normal" },
      { label: "Negrito", value: "bold" }
    ]
  }
};

const fontFields = ["font-size", "font-family", "font-style", "font-weight"];

const fillFields = ["fill"];

function FieldForm({
  name,
  fontIndexs,
  fillIndexs,
  props,
  fetchResponses
}: any) {
  const { watch, control, setValue, getValues } = useFormContext();

  const id = config[name].getName(name, props, {
    ...fontIndexs,
    ...fillIndexs
  });

  const [stateValue, setStateValue] = useState(getValues(id + ".#text"));

  useEffect(() => {
    const hasName = watch(id + ".$name");
    if (!hasName) setValue(id + ".$name", name);
  }, [id, name]);

  return (
    <FormField
      control={control}
      name={id + ".#text"}
      render={({ field }) => (
        <FormItem className="w-full">
          <FormLabel className="flex gap-2">
            {config[name as keyof typeof config].label}
          </FormLabel>
          <FormControl>
            {config[name as keyof typeof config]?.select ||
            (config[name as keyof typeof config].type === "fetch" &&
              fetchResponses?.[name as keyof typeof fetchResponses].length) ? (
              <Select
                {...field}
                onValueChange={(value) => field.onChange(value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {(
                      config[name as keyof typeof config]?.select ??
                      fetchResponses?.[name as keyof typeof fetchResponses]
                    )?.map(({ label, value }) => (
                      <SelectItem value={value}>{label}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            ) : config[name as keyof typeof config]?.slider ? (
              <Input
                {...field}
                type="range"
                label={`${field.value}${config[name as keyof typeof config]?.slider?.unit}`}
                min={config[name as keyof typeof config]?.slider?.min}
                max={config[name as keyof typeof config]?.slider?.max}
              />
            ) : (
              <Input
                defaultValue={field.value}
                onBlur={() => {
                  setValue(id + ".#text", stateValue);
                }}
                onChange={(event) => {
                  setStateValue(event.target.value);
                  debounce(() => {
                    setValue(id + ".#text", stateValue);
                  }, 500)();
                }}
                type={config[name as keyof typeof config]?.type}
              />
            )}
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export function TextSymbolizer(props) {
  const { watch, control } = useFormContext();
  const stylingId = watch(STYLING_KEY);

  const service = watch(`${stylingId}.service`);
  const { data: layer } = useLayer(service);

  const { data: fontFamily } = useQuery({
    queryKey: ["fonts", { layer, service }],
    queryFn: async () => await StylingService.getFonts(layer, service)
  });

  const { data: fields } = useQuery({
    queryKey: ["fields", { layer, service }],
    queryFn: async () => await StylingService.getFields(layer, service)
  });

  const fetchResponses = {
    "font-family": fontFamily ?? []
  };

  const FontCssParameter = watch(
    `${props.rulesKey}.${props?.symbolizer ?? "TextSymbolizer"}.Font.CssParameter`
  );
  const FillCssParameter = watch(
    `${props.rulesKey}.${props?.symbolizer ?? "TextSymbolizer"}.Fill.CssParameter`
  );

  const fontIndexs = useMemo(() => {
    let lastIndex = FontCssParameter?.length ?? 0;

    const value = fontFields.reduce((indexes: Record<string, number>, name) => {
      const index = FontCssParameter?.findIndex?.(
        (item: any) => item?.["$name"] === name
      );
      if (index !== -1) {
        indexes[name] = index;
      } else {
        indexes[name] = lastIndex += 1;
      }
      return indexes;
    }, {});

    return value;
  }, [FontCssParameter]);

  const fillIndexs = useMemo(() => {
    let lastIndex = FillCssParameter?.length ?? 0;

    const value = fillFields.reduce((indexes: Record<string, number>, name) => {
      const index = FillCssParameter?.findIndex?.(
        (item: any) => item?.["$name"] === name
      );
      if (index !== -1) {
        indexes[name] = index;
      } else {
        indexes[name] = lastIndex += 1;
      }
      return indexes;
    }, {});

    return value;
  }, [FillCssParameter]);

  return (
    <AutoAccordion
      trigger={
        <>
          <h1 className="py-2">Texto</h1>
          <hr className="py-2" />
        </>
      }
      value={`${props.rulesKey}.TextSymbolizer`}
    >
      <FormField
        control={control}
        name={`${props.rulesKey}.${props?.symbolizer ?? "TextSymbolizer"}.Label.PropertyName`}
        render={({ field }) => (
          <FormItem className="w-full">
            <FormLabel className="flex gap-2">Etiqueta</FormLabel>
            <FormControl>
              <Select
                {...field}
                onValueChange={(value) => field.onChange(value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {fields?.map(({ label, value }) => (
                      <SelectItem value={value}>{label}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {fillFields.concat(fontFields).map((name) => (
        <FieldForm
          {...{ name, fontIndexs, fillIndexs, props, fetchResponses }}
          key={name}
        />
      ))}
    </AutoAccordion>
  );
}

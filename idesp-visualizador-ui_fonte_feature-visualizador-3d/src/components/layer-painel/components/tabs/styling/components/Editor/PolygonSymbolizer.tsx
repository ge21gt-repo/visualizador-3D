import { useFormContext } from "react-hook-form";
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
import { Input } from "../../../../../../ui/input";
import { useEffect, useMemo, useState } from "react";
import { LineSymbolizer } from "./LineSymbolizer";
import { AutoAccordion } from "../../../../../../ui/accordion";
import debounce from "debounce";

type IConfig = {
  label: string;
  type?: "color" | "text" | "number";
  max?: number;
  min?: number;
  select?: { label: string; value: string }[];
  slider?: {
    unit: string;
    min: number;
    max: number;
  };
};

const config: Record<string, IConfig> = {
  fill: {
    label: "Cor de Preenchimento",
    type: "color"
  },
  "fill-opacity": {
    label: "Opacidade do preenchimento (0 - 1)",
    type: "number"
  },
  stroke: {
    label: "Cor do Traço",
    type: "color"
  },
  "stroke-width": {
    label: "Largura do traçado",
    slider: {
      unit: "px",
      min: 0,
      max: 20
    }
  },
  "stroke-opacity": {
    label: "Opacidade do traço (0 - 1)",
    type: "number"
  },
  "stroke-dasharray": {
    label: "Estilo do traço",
    select: [
      { label: "Sólido", value: "" },
      { label: "Pontilhado", value: "2 8" },
      { label: "Traço", value: "2 24" },
      { label: "Ponto Traço", value: "16 16" },
      { label: "Ponto Traço Traço", value: "16 32" }
    ]
  },
  "stroke-linecap": {
    label: "Limite da linha",
    select: [
      { label: "Rente", value: "butt" },
      { label: "Redondo", value: "round" },
      { label: "Quadrado", value: "square" }
    ]
  },
  "stroke-linejoin": {
    label: "Junção da linha",
    select: [
      { label: "Miter", value: "miter" },
      { label: "Redondo", value: "round" },
      { label: "Bisel", value: "bevel" }
    ]
  }
};

const fillFields = ["fill", "fill-opacity"];

function FieldForm({
  name,
  makeId
}: {
  name: string;
  makeId: (name: string) => string;
}) {
  const { watch, control, setValue, getValues } = useFormContext();
  const id = makeId(name);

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
            {config[name as keyof typeof config]?.select ? (
              <Select
                {...field}
                onValueChange={(value) => field.onChange(value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {config[name as keyof typeof config]?.select?.map(
                      ({ label, value }) => (
                        <SelectItem value={value}>{label}</SelectItem>
                      )
                    )}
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

export function PolygonSymbolizer(props) {
  const { watch } = useFormContext();

  const FillCssParameter = watch(
    `${props.rulesKey}.${props?.symbolizer ?? "PolygonSymbolizer"}.Fill.CssParameter`
  );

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

  const makeFillId = (name: string) =>
    `${props.rulesKey}.${props?.symbolizer ?? "PolygonSymbolizer"}.Fill.CssParameter.${fillIndexs[name]}`;

  if (!Array.isArray(FillCssParameter)) return null;

  return (
    <>
      <AutoAccordion
        trigger={
          <>
            <h1 className="py-2">Preenchimento</h1>
            <hr className="py-2" />
          </>
        }
        value={`${props.rulesKey}.${props?.symbolizer ?? "PolygonSymbolizer"}.Fill.CssParameter`}
      >
        {fillFields.map((name) => (
          <FieldForm name={name} makeId={makeFillId} />
        ))}
      </AutoAccordion>
      <LineSymbolizer
        {...props}
        symbolizer={props?.symbolizer ?? "PolygonSymbolizer"}
      />
    </>
  );
}

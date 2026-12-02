import { useEffect, useMemo, useState } from "react";
import { useFormContext } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "../../../../../../ui/form";
import { cn } from "../../../../../../../utils/cn";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "../../../../../../ui/select";
import { Input } from "../../../../../../ui/input";
import { Accordion, AutoAccordion } from "../../../../../../ui/accordion";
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

const requiredNames = [
  "stroke",
  "stroke-width",
  "stroke-opacity",
  "stroke-linecap",
  "stroke-linejoin"
];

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

export function LineSymbolizer(props) {
  const { watch, control, setValue } = useFormContext();

  const CssParameter = watch(
    `${props.rulesKey}.${props?.symbolizer ?? "LineSymbolizer"}.Stroke.CssParameter`
  );

  const indexes = useMemo(() => {
    let lastIndex = CssParameter?.length ?? 0;

    const value = requiredNames.reduce(
      (indexes: Record<string, number>, name) => {
        const index = CssParameter?.findIndex?.(
          (item: any) => item?.["$name"] === name
        );
        if (index !== -1) {
          indexes[name] = index;
        } else {
          indexes[name] = lastIndex += 1;
        }
        return indexes;
      },
      {}
    );

    return value;
  }, [CssParameter]);

  const makeId = (name: string) =>
    `${props.rulesKey}.${props?.symbolizer ?? "LineSymbolizer"}.Stroke.CssParameter.${indexes[name]}`;

  if (!Array.isArray(CssParameter)) return null;

  return (
    <AutoAccordion
      trigger={
        <>
          <h1 className="py-2">Traço</h1>
          <hr className="py-2" />
        </>
      }
      value={`${props.rulesKey}.${props?.symbolizer ?? "LineSymbolizer"}.Stroke.CssParameter`}
    >
      {requiredNames.map((name) => (
        <FieldForm key={name} name={name} makeId={makeId} />
      ))}
    </AutoAccordion>
  );
}

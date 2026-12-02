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
import { PolygonSymbolizer } from "./PolygonSymbolizer";
import { AutoAccordion } from "../../../../../../ui/accordion";

const standartOptions = ["circle", "square", "triangle", "star", "cross", "x"];

const shapeOptions = [
  "shape://vertline",
  "shape://horline",
  "shape://slash",
  "shape://backslash",
  "shape://slash",
  "shape://dot",
  "shape://plus",
  "shape://times",
  "shape://oarrow",
  "shape://carrow"
];

const weatherOptions = [
  "extshape://triangle",
  "extshape://emicircle",
  "extshape://triangleemicircle",
  "extshape://narrow",
  "extshape://sarrow"
];

const markOptions: string[] = standartOptions
  .concat(shapeOptions)
  .concat(weatherOptions);

export function PointSymbolizer(props) {
  const { control } = useFormContext();

  return (
    <>
      <AutoAccordion
        trigger={
          <>
            <h1 className="py-2">Marcador</h1>
            <hr className="py-2" />
          </>
        }
        value={`${props.rulesKey}.PointSymbolizer`}
      >
        <FormField
          control={control}
          name={`${props.rulesKey}.PointSymbolizer.Graphic.Mark.WellKnownName`}
          render={({ field }) => (
            <FormItem className="w-full">
              <FormLabel className="flex gap-2">Forma</FormLabel>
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
                      {markOptions.map((mark) => (
                        <SelectItem value={mark}>
                          {mark.toLocaleUpperCase()}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name={`${props.rulesKey}.PointSymbolizer.Graphic.Size`}
          render={({ field }) => (
            <FormItem className="w-full">
              <FormLabel className="flex gap-2">
                Raio:{" "}
                {!!field.value && `(${parseInt(String(field.value / 2))}px)`}
              </FormLabel>
              <FormControl>
                <Input {...field} type="range" min={2} max={200} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name={`${props.rulesKey}.PointSymbolizer.Graphic.Rotation`}
          render={({ field }) => (
            <FormItem className="w-full">
              <FormLabel className="flex gap-2">
                Raio: {!!field.value && `(${field.value}°)`}
              </FormLabel>
              <FormControl>
                <Input {...field} type="range" min={0} max={360} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </AutoAccordion>
      <PolygonSymbolizer {...props} symbolizer="PointSymbolizer.Graphic.Mark" />
    </>
  );
}

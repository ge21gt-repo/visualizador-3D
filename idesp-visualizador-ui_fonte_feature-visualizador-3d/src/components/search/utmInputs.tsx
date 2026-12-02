import { useFormContext } from "react-hook-form";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Label } from "../ui/label";
import { cn } from "../../utils/cn";
import { useCoordinateActions } from "../../store/coordinateStore";

function InputCoordinates({
  name,
  className,
  label,
  options,
}: {
  name: string;
  className?: string;
  label?: string;
  defaultValue?: string;
  options?: { value: string; label: string; defaultChecked?: boolean }[];
}) {
  const form = useFormContext();
  const { setFocus } = useCoordinateActions();

  if (options) {
    const defaultOption = options.find((option) => option.defaultChecked);
    return (
      <Select
        defaultValue={defaultOption?.value}
        {...form.register(name, { required: true })}
        onValueChange={(value) => form.setValue(name, value)}
      >
        <SelectTrigger className={cn("h-8 w-16", className)}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {options.map(({ value, label }) => (
              <SelectItem value={value}>{label}</SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    );
  }
  return (
    <div className="flex gap-2">
      <Input
        onFocus={() => setFocus(true)}
        {...form.register(name)}
        className={cn("h-8 w-16", className)}
        helperText={label}
        type="number"
      />
    </div>
  );
}

export function UTMInputs() {
  return (
    <>
      <div className="ml-auto ms-1 flex w-full items-center gap-4 p-1">
        <Label>Datum</Label>
        <div className="flex w-full justify-end">
          <div className="flex w-full gap-2">
            <InputCoordinates
              name="utm.proj"
              className="w-full"
              options={[
                { value: "23S", label: "Sirgas 2000 23S" },
                { value: "22S", label: "Sirgas 2000 22S" },
              ]}
            />
          </div>
        </div>
      </div>
      <div className="ms-12 flex items-center justify-between gap-2 p-1">
        <Label>X</Label>
        <InputCoordinates name="utm.x" className="w-44" />
        <Label>Y</Label>
        <InputCoordinates name="utm.y" className="w-44" />
      </div>
    </>
  );
}

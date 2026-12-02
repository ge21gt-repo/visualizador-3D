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
import { Tooltip } from "antd";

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
  options?: string[];
}) {
  const form = useFormContext();
  const { setFocus } = useCoordinateActions();

  if (options)
    return (
      <Select
        {...form.register(name, { required: true })}
        onValueChange={(value) => form.setValue(name, value)}
      >
        <SelectTrigger className="h-8 w-16">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {options.map((option) => (
              <SelectItem value={option}>{option}</SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    );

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

export function DmsInputs() {
  const latInputs = [
    { name: "latDegrees", label: "°" },
    { name: "latMinutes", label: "'" },
    { name: "latSeconds", label: '"', className: "h-8 w-28" },
    { name: "latDirection", options: ["N", "S"] },
  ];
  const lngInputs = [
    { name: "longDegrees", label: "°" },
    { name: "longMinutes", label: "'" },
    { name: "longSeconds", label: '"', className: "h-8 w-28" },
    { name: "longDirection", options: ["O", "L"] },
  ];

  return (
    <>
      <div className="ml-auto flex items-center gap-4 p-1">
        <Tooltip title="0 e 90" placement="right">
          <Label>Latitude</Label>
        </Tooltip>
        <div className="flex justify-end">
          <div className="flex gap-2">
            {latInputs.map((input) => (
              <InputCoordinates key={input.name} {...input} />
            ))}
          </div>
        </div>
      </div>
      <div className="flex w-full items-center justify-between gap-2 p-1">
        <Tooltip title="0 e 180" placement="right">
          <Label>Longitude</Label>
        </Tooltip>
        <div className="flex gap-2">
          {lngInputs.map((input) => (
            <InputCoordinates key={input.name} {...input} />
          ))}
        </div>
      </div>
    </>
  );
}

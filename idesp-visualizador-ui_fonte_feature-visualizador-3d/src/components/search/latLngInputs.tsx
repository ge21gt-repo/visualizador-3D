import { useFormContext } from "react-hook-form";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { useCoordinateActions } from "../../store/coordinateStore";

export function LatLngInputs() {
  const form = useFormContext();
  const { setFocus } = useCoordinateActions();

  return (
    <>
      <div className="ml-auto flex items-center gap-4 p-1">
        <Label>Latitude</Label>
        <div className="flex justify-end">
          <Input
            {...form.register("lat")}
            onFocus={() => setFocus(true)}
            className="h-8"
            type="text"
          />
        </div>
      </div>
      <div className="flex w-full items-center justify-between gap-2 p-1">
        <Label>Longitude</Label>
        <Input
          {...form.register("long")}
          onFocus={() => setFocus(true)}
          className="h-8 "
          type="text"
        />
      </div>
    </>
  );
}

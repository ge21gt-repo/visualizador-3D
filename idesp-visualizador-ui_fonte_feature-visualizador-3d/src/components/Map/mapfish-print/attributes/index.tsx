import { useFormContext } from "react-hook-form";
import { Label } from "../../../ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "../../../ui/select";
import { useMapfishCapabilities, useMapfishPrintApps } from "../use-report";

import components from "./components";

export function Attributes() {
  const { apps } = useMapfishPrintApps();
  const form = useFormContext();
  const app = form.watch("mapfish.app-print");

  const { layouts, attributes } = useMapfishCapabilities(app);

  return (
    <div className="flex flex-col gap-2 w-full h-full">
      <div className="w-full">
        <Select
          value={app}
          onValueChange={(value) => form.setValue("mapfish.app-print", value)}
        >
          <Label>Configuração</Label>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {apps.map((app: string) => (
                <SelectItem value={app}>{app}</SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        {!!layouts.length && (
          <Select
            value={form.watch("mapfish.app-layout")}
            onValueChange={(value) =>
              form.setValue("mapfish.app-layout", value)
            }
          >
            <Label>Tamanho Folha</Label>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {layouts.map((app: { name: string }) => (
                  <SelectItem value={app.name}>{app.name}</SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        )}
      </div>
      {attributes.map((attr) => {
        const Component = components[attr.type as keyof typeof components];
        return Component ? <Component {...attr} /> : null;
      })}
    </div>
  );
}

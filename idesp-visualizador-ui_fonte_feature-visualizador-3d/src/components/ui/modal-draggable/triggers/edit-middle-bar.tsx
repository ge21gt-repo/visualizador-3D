import { PropsWithChildren } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "..";

import { useFieldArray, useFormContext } from "react-hook-form";
import { DialogTrigger } from "../../ui/dialog";
import { sideBar } from "../../../../service/mock/context-map";
import { getPluginName, render } from "../../../../utils/render-components";

export function EditMiddleBar({ children }: PropsWithChildren) {
  const form = useFormContext();

  const { remove, append } = useFieldArray({
    control: form.control,
    name: "sideBar.actions.middle",
  });

  const activePlugins = form.watch("sideBar.actions.middle");
  const avaliablePlugins = sideBar.actions.middle.filter(
    (plugin) => !activePlugins.includes(plugin),
  );

  return (
    <Dialog modal={false}>
      <DialogTrigger>{children}</DialogTrigger>
      <DialogContent className="max-w-fit">
        <DialogHeader>
          <DialogTitle>Editar Barra de Plugins</DialogTitle>
          <DialogDescription>
            Aqui você pode adicionar ou remover plugins da barra.
          </DialogDescription>
          <div className="relative flex w-full gap-2">
            <section className="flex h-full max-h-64 min-h-40 w-1/2 cursor-pointer flex-col overflow-auto rounded border px-2 hover:border-black">
              {activePlugins.map((p, i) => (
                <p
                  className="text-nowrap px-2 hover:bg-Primary-50"
                  onClick={() => remove(i)}
                >
                  {getPluginName(p)}
                </p>
              ))}
            </section>
            <section className="flex h-full max-h-40 min-h-40 w-1/2 cursor-pointer flex-col overflow-auto rounded border px-2 hover:border-black">
              {avaliablePlugins.map((p) => (
                <p
                  className="text-nowrap px-2 hover:bg-Primary-50"
                  onClick={() => append(p)}
                >
                  {getPluginName(p)}
                </p>
              ))}
            </section>
          </div>
        </DialogHeader>
        <DialogFooter></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

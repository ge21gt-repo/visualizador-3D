import { useCallback, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "..";
import { create } from "zustand";
import { Button } from "../../button";

import { useForm, useFormContext } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../../form";
import { Input } from "../../input";
import { FaPaste } from "react-icons/fa";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../select";
import { cn } from "../../../../utils/cn";
import { makeLayer } from "../../../../service/mock/context-map";

export const useAddLayerModal = create<{
  open: boolean;
  id?: string;
  setId: (id: string) => void;
  toggle: (bool?: boolean) => void;
}>((set, get) => ({
  open: false,
  setId: (id: string) =>
    set({
      id,
    }),
  toggle: (bool) =>
    set({ open: typeof bool === "boolean" ? bool : !get().open }),
}));

function AddLayerForm({ form }: any) {

  const type = form.watch("type");

  const needID = ["drawer-ge-wfs", "csw"].includes(type);
  const needName = ["annotations"].includes(type);
  const needLayerName = ["ows"].includes(type);

  return (
    <form className="flex flex-col gap-2">
      <FormField
        control={form.control}
        name="type"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="flex gap-2">Tipo</FormLabel>
            <FormControl>
              <Select
                {...field}
                onValueChange={(value: string) => {
                  form.setValue("type", value);
                }}
              >
                <SelectTrigger className={cn("w-full")}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent style={{ zIndex: 9996 }}>
                  <SelectItem value="csw">CSW</SelectItem>
                  <SelectItem value="ows">OWS</SelectItem>
                  <SelectItem value="annotations">Anotações</SelectItem>
                  <SelectItem value="drawer-ge-wfs">
                    SIMM Drawer Service
                  </SelectItem>
                </SelectContent>
              </Select>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      {needID && (
        <FormField
          control={form.control}
          name="id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>ID metadado</FormLabel>
              <FormControl className="relative">
                <Input
                  {...field}
                  icon={
                    <FaPaste className="absolute right-3 top-3 cursor-pointer text-Primary-50 hover:text-Primary-100" />
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
      {needLayerName && (
        <FormField
          control={form.control}
          name="layerName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome da Camada</FormLabel>
              <FormControl className="relative">
                <Input
                  {...field}
                  icon={
                    <FaPaste className="absolute right-3 top-3 cursor-pointer text-Primary-50 hover:text-Primary-100" />
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
      {needName && (
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome</FormLabel>
              <FormControl className="relative">
                <Input
                  {...field}
                  icon={
                    <FaPaste className="absolute right-3 top-3 cursor-pointer text-Primary-50 hover:text-Primary-100" />
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
      <FormField
        control={form.control}
        name="url"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Url da camada</FormLabel>
            <FormControl className="relative">
              <Input
                {...field}
                icon={
                  <FaPaste className="absolute right-3 top-3 cursor-pointer text-Primary-50 hover:text-Primary-100" />
                }
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </form>
  );
}

export function AddLayerModal() {
  const { id, open, toggle } = useAddLayerModal();
  const parentForm = useFormContext();
  const service = parentForm.getValues(id + ".service");
  const form = useForm({
    defaultValues: {
      type: "tms",
      url: "",
    },
  });

  const save = useCallback(() => {
    try {
      const newService = form.getValues();
      if (service) {
        parentForm.setValue(
          id!,
          makeLayer(newService),
        );
        return;
      }

      const layers = parentForm.getValues(id + ".layers") ?? [];
      const newBase = makeLayer(newService);
      parentForm.setValue(id + ".layers", [newBase, ...layers]);
    } catch (e) { /* */ } finally {
      toggle();
    }
  }, [form, id, parentForm, toggle, service]);

  useEffect(() => {
    if (service) form.reset(service);
    else form.reset();
  }, [form, open, service]);

  return (
    <Dialog key={"" + open} defaultOpen={open} onOpenChange={toggle}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adicionar Camada</DialogTitle>
          <DialogDescription>
            Camada exibirá na pasta da ação.
          </DialogDescription>
        </DialogHeader>
        <AddLayerForm form={form} />
        <DialogFooter>
          <Button onClick={save}>Salvar</Button>
          <Button variant="secondary" onClick={() => toggle()}>
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

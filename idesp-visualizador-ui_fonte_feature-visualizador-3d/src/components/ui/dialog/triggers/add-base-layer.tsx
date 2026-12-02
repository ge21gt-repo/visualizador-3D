/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "..";
import { create } from "zustand";
import { Button } from "../../button";

import { useForm, useFormContext } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "../../form";
import { Input } from "../../input";
import { FaPaste, FaRegQuestionCircle } from "react-icons/fa";
import {
  BaseLayer,
  BaseLayerProps
} from "../../../layer-painel/components/base-layer/board";
import { Tooltip } from "antd";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "../../select";
import { cn } from "../../../../utils/cn";

function visible(get: any, set: any, bool?: boolean | number) {
  const isBool = typeof bool === "boolean";

  const isNumber = typeof bool === "number";

  set({
    open: isBool ? bool : !get().open,
    currentIndex: isNumber ? bool : -1
  });
}

export const useAddBaseLayerModal = create<{
  open: boolean;
  currentIndex: number;
  toggle: (bool?: boolean | number) => void;
}>((set, get) => ({
  open: false,
  currentIndex: -1,
  toggle: (bool) => visible(get, set, bool)
}));

const description = (
  <ul className="list-disc ms-3">
    <li>
      TMS: Um serviço de mapas que usa tiles (mosaicos) pré-gerados e
      organizados em uma grade para rápida visualização.
    </li>
    <br />
    <li>
      WMTS: Um padrão definido pelo OGC (Open Geospatial Consortium) para a
      entrega de mapas dinâmicos de (mosaicos) pré-gerados, permitindo uma
      grande flexibilidade na composição e renderização das camadas de mapa.
    </li>
  </ul>
);

function AddBaseLayerForm() {
  const form = useFormContext<BaseLayerProps>();

  const url = form.watch("url");

  return (
    <form className="flex flex-col gap-2">
      <FormField
        control={form.control}
        name="type"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="flex gap-2">
              Tipo
              <Tooltip title={description} placement="top" zIndex={9999}>
                <FaRegQuestionCircle className="text-Primary-400" />
              </Tooltip>
            </FormLabel>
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
                  <SelectItem value="tms">TMS</SelectItem>
                  <SelectItem value="wmts">WMTS</SelectItem>
                </SelectContent>
              </Select>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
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
                  <FaPaste className="absolute top-3 right-3 text-Primary-50 hover:text-Primary-100 cursor-pointer" />
                }
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="baseName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Titulo</FormLabel>
            <FormControl className="relative">
              <Input {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <div className="flex items-center w-full">
        {url && <BaseLayer {...form.watch()} />}
      </div>
    </form>
  );
}

export function AddBaseLayerModal() {
  const { open, toggle, currentIndex } = useAddBaseLayerModal();
  const parentForm = useFormContext();
  const bases = parentForm.watch("bases");

  const form = useForm({
    defaultValues: {
      type: "tms",
      url: "",
      baseName: ""
    }
  });

  const save = useCallback(() => {
    const newBase = form.getValues();
    const bases = parentForm.getValues("bases");
    if (typeof currentIndex === "number" && currentIndex >= 0)
      parentForm.setValue(`bases.${currentIndex}`, newBase);
    else parentForm.setValue("bases", [newBase, ...bases]);
    toggle();
  }, [currentIndex, form, parentForm, toggle]);

  useEffect(() => {
    form.reset(bases?.[currentIndex]);
  }, [bases, currentIndex, form, open]);

  return (
    <Dialog key={"" + open} defaultOpen={open} onOpenChange={toggle}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adicionar Camada Base</DialogTitle>
          <DialogDescription>
            Camada exibida abaixo de todas as outras camadas.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <AddBaseLayerForm />
        </Form>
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

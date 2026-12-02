import { PropsWithChildren, useState } from "react";
import {
  Dialog,
  DialogContent,
} from "../../../ui/dialog";
import { DialogTrigger } from "../../../ui/dialog";
import { Header } from "./header";
import { Navigation } from "./navigation";
import { Content } from "./content";
import { Footer } from "./footer";
import { useFormContext } from "react-hook-form";
import {
  getTitle,
} from "../../../layer-painel/components/folder/folder-item";
import { getLayers, getService, getServiceProps, withIdentify } from ".";
import { useLayers } from "../../../layer-painel/components/folder/hook";

export function TriggerFullscreen({
  children,
  latLng,
}: PropsWithChildren<any>) {
  const form = useFormContext();
  const services =
    form.watch("folders")?.map(getLayers)?.map(withIdentify) ?? [];

  const layers = useLayers(services.flat().map(getService));

  const [index, setIndex] = useState(0);

  if (!latLng || !layers.data || !layers.data?.length) return null;

  function onchange(crrIndex: number) {
    if (!layers.data?.length) return;
    if (crrIndex < 0 || crrIndex >= layers.data?.length) return;
    setIndex(crrIndex);
  }

  const currentLayer = layers.data?.[index];

  return (
    <Dialog defaultOpen={!children}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="flex flex-col w-screen max-w-screen h-screen max-h-screen sm:rounded-none">
        <Header latLng={latLng} title={getTitle(currentLayer)}>
          <Navigation
            totalItems={layers.data?.length}
            page={index}
            onChange={onchange}
          />
        </Header>
        <section className="pt-4 h-full overflow-auto">
          <Content
            key={index}
            {...currentLayer}
            latLng={latLng}
            service={getServiceProps(services, index)}
          />
        </section>
        <Footer
          latLng={latLng}
          isFullscreen
        />
      </DialogContent>
    </Dialog>
  );
}

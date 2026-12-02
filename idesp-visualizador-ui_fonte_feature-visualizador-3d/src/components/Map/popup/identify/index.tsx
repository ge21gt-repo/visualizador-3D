import { Header } from "./header";
import { Navigation } from "./navigation";
import { Content } from "./content";
import { useFormContext } from "react-hook-form";
import { getTitle } from "../../../layer-painel/components/folder/folder-item";
import { useEffect, useMemo, useState } from "react";
import { useLayers } from "../../../layer-painel/components/folder/hook";
import { Dialog, DialogContent, DialogHeader } from "../../../ui/ui/dialog";
import { GetFeatureInfoList } from "./service";
import { useCreateMode, useEditMode } from "./wfst/context/useEditMode";
import { IoLockClosedSharp, IoLockOpenSharp } from "react-icons/io5";

export function withIdentify(folder: any) {
  return folder?.filter(
    (layer: any) => layer?.options?.identify && layer?.options?.visible
  );
}

export function getLayers(data: any) {
  return data?.layers;
}

export function getService(data: any) {
  return data?.service;
}

export function getServiceProps(services: [][], index: number) {
  return services.flat()[index];
}

export function IdentifyPopup({ latLng }: any) {
  const { createMode, actions } = useCreateMode();
  const [noDrag, setDrag] = useState(true);

  const [isOpen, setIsOpen] = useState(true);
  const { editMode } = useEditMode();
  const form = useFormContext();
  const services = (
    form.watch("folders")?.map(getLayers)?.map(withIdentify)?.filter(Boolean) ??
    []
  )
    .flat()
    ?.map(getService);

  const layers = useLayers(services);
  const [index, setIndex] = useState(0);

  const identify = form.watch("identify");

  const features = GetFeatureInfoList(services, layers.data, identify);
  const { withDataLength, currentLayer } = useMemo(() => {
    const data =
      features?.data?.map?.((d, index) => ({
        ...d,
        ctxService: services?.[index],
        owsService: layers?.data?.[index]
      })) ?? [];
    const withData = data?.filter((d) => d?.data?.features?.length);
    const withDataLength = withData?.length;
    const currentLayer = withData?.[index];

    return {
      withDataLength,
      currentLayer,
      data
    };
  }, [features?.data, index, services, layers?.data]);

  useEffect(() => {
    setIndex(0);
    setIsOpen(!!withDataLength);
  }, [services.length, latLng, withDataLength]);

  if (
    (!latLng || !features.data || !features.data?.length || !services.length) &&
    !createMode
  )
    return null;

  function onchange(crrIndex: number) {
    if (!withDataLength) return;
    if (crrIndex < 0 || crrIndex >= withDataLength) return;
    setIndex(crrIndex);
  }

  return (
    <Dialog open={isOpen} modal={false}>
      <DialogContent noClose noDrag={noDrag}>
        <Header
          latLng={latLng}
          title={getTitle(currentLayer?.owsService)}
          midHeader={
            noDrag ? (
              <IoLockClosedSharp
                className="cursor-pointer"
                onClick={() => setDrag(false)}
              />
            ) : (
              <IoLockOpenSharp
                className="cursor-pointer"
                onClick={() => setDrag(true)}
              />
            )
          }
          onClose={() => {
            setIsOpen(false);
            actions.toggle(false, undefined);
          }}
        >
          {!editMode && (
            <Navigation
              totalItems={withDataLength}
              page={index}
              onChange={onchange}
            />
          )}
        </Header>
        <section className="pt-4 max-h-80 overflow-auto">
          <Content key={index} {...currentLayer} refetch={features.refetch} />
        </section>
      </DialogContent>
    </Dialog>
  );
}

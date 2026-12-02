import { PropsWithChildren, useEffect, useState } from "react";
import { useForm, FormProvider, useFormContext } from "react-hook-form";
import "./style.css";
import { SearchCatalog } from "./components/Search";
import { useDebounce } from "use-debounce";
import { CatalogItems } from "./components/CatalogItems";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTrigger
} from "../ui/dialog";
import { SelectCatalog } from "./components/Menu/selectCatalog";
import { ViewLayerInMapBtn } from "./components/CatalogOpenNewMap";
import { useFocus } from "../../../store/coordinateStore";
import { ViewCatalogPageBtn } from "./components/OpenCatalog";
import { IoLockClosedSharp, IoLockOpenSharp } from "react-icons/io5";

export const Catalog = ({ children }: PropsWithChildren) => {
  const parent = useFormContext();
  const form = useForm();
  const [shouldFetch, setShouldFetch] = useState(false);
  const sideContext = parent.watch("sideBar") as any;

  const focus = useFocus();

  const toggleShouldFetch = () => {
    setShouldFetch((prevShouldFetch) => !prevShouldFetch);
  };

  const filter = form.watch("search");
  const [debouncedFilter] = useDebounce(filter, 1000);

  useEffect(() => {
    form.setValue("search", debouncedFilter);
  }, [debouncedFilter, form]);

  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (sideContext?.withoutLateral && !open) setOpen(true);
  }, [sideContext?.withoutLateral]);

  useEffect(() => {
    if (sideContext?.withoutLateral) setOpen(!focus);
  }, [focus]);

  const [noDrag, setDrag] = useState(true);

  return (
    <FormProvider {...form}>
      <Dialog
        modal={false}
        open={open}
        onOpenChange={sideContext?.withoutLateral ? undefined : setOpen}
      >
        <DialogTrigger>{children}</DialogTrigger>
        <FormProvider {...parent}>
          <DialogContent
            noClose={sideContext?.withoutLateral}
            noDrag={sideContext?.withoutLateral || noDrag}
            className="flex flex-col bg-[#F7F6F3] max-w-sm w-sm max-h-[calc(100vh-2rem)] h-fit w-screen overflow-hidden"
            onInteractOutside={(e) => {
              e.preventDefault();
            }}
          >
            <FormProvider {...form}>
              <div>
                <DialogHeader>
                  <div className="w-2 bg-[#ED5B5B]"></div>
                  <div className="m-2 text-xl text-Neutral-700">Catálogo</div>
                  {!sideContext?.withoutLateral && (
                    <div className="absolute right-8">
                      {noDrag ? (
                        <IoLockClosedSharp onClick={() => setDrag(false)} />
                      ) : (
                        <IoLockOpenSharp onClick={() => setDrag(true)} />
                      )}
                    </div>
                  )}
                </DialogHeader>
                <SearchCatalog shouldFetch={toggleShouldFetch} />
                <SelectCatalog parentForm={parent} />
              </div>
            </FormProvider>
            <FormProvider {...parent}>
              <div className="flex h-fit w-sm">
                <CatalogItems
                  search={filter}
                  shouldFetch={shouldFetch}
                  debouncedFilter={debouncedFilter}
                />
              </div>
              <div className="flex gap-2">
                <ViewCatalogPageBtn />
                <ViewLayerInMapBtn />
              </div>
            </FormProvider>
          </DialogContent>
        </FormProvider>
      </Dialog>
    </FormProvider>
  );
};

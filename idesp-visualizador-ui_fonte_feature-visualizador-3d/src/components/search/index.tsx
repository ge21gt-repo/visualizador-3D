/* eslint-disable @typescript-eslint/no-explicit-any */
import { GrClose } from "react-icons/gr";
import { BiSearch } from "react-icons/bi";
import { useForm, useFormContext } from "react-hook-form";
import { cn } from "../../utils/cn";
import { useCallback } from "react";
import {
  STREET_SEARCH_FOCUS,
  STREET_SEARCH_FOCUS_HISTORY,
  useSearch,
} from "./hook/useSearch";
import { MenuGraus } from "../Map/dropdown-menu";
import {
  useCoordinateActions,
  useDecimals,
  useDegrees,
  useFocus,
  useInline,
  useUtm,
} from "../../store/coordinateStore";

import { DmsInputs } from "./dmsInputs";
import { LatLngInputs } from "./latLngInputs";
import { InlineInput } from "./inlineInput";
import { Form } from "../ui/form";
import { assemblyDms } from "./hook/useSearch/dms-search";
import { assemblyLatLng } from "./hook/useSearch/latlng-search";
import { UTMInputs } from "./utmInputs";
import { assemblyUTM } from "./hook/useSearch/utm-search";
import { FaMapMarkerAlt } from "react-icons/fa";

const fields = [
  "search",
  "lat",
  "long",
  "latDegrees",
  "latMinutes",
  "latSeconds",
  "longDegrees",
  "longMinutes",
  "longSeconds",
  "latDirection",
  "longDirection",
];

export function Search() {
  const parent = useFormContext();
  const form = useForm<Record<string, any>>({
    defaultValues: {
      [STREET_SEARCH_FOCUS]: false,
      latDirection: "N",
      longDirection: "O",
    },
  });
  const { setFocus } = useCoordinateActions();
  const focus = useFocus();

  const decimals = useDecimals();
  const degrees = useDegrees();
  const utm = useUtm();
  const inline = useInline();
  const target = parent.watch(STREET_SEARCH_FOCUS);

  const handleRemoveMarker = () => {
    parent.setValue(STREET_SEARCH_FOCUS, null);
  };

  const clear = () => {
    fields.forEach((field) => form.setValue(field, ""));

    form.setValue(STREET_SEARCH_FOCUS, false);
    setFocus(false);
  };
  const search = form.watch("search");

  const { data, isFetching, isError } = useSearch(search);
  const buscou = !!search && search.trim().length >= 3;

  const histories = parent.watch(STREET_SEARCH_FOCUS_HISTORY);
  const setTarget = useCallback(
    (target: any) => {
      parent.setValue(STREET_SEARCH_FOCUS, target);
      const h = histories || [];

      if (!h.filter((s: any) => s.osm_id == target.osm_id).length)
        parent.setValue(STREET_SEARCH_FOCUS_HISTORY, [...h, target]);

      // StreetSearch (Map/street-search) só move a câmera do Leaflet 2D via
      // useMap()/flyToBounds — no modo Cesium 3D isso não tem efeito nenhum
      // (câmera fica parada onde estava). "map-extent" é o campo que os dois
      // modos observam de verdade (useCesium/handleBbox no leaflet.tsx), o
      // mesmo usado por "mover para extensão da camada" — setar aqui também
      // faz a busca funcionar nos dois modos.
      if (target?.boundingbox) {
        const [south, north, west, east] = target.boundingbox.map(parseFloat);
        parent.setValue("map-extent", [
          [north, east],
          [south, west],
        ]);
      }

      form.setValue(STREET_SEARCH_FOCUS, false);
      form.setValue("search", "");
      setFocus(false);
    },
    [parent, histories, form, setFocus],
  );

  const handleSearchCoordinates = useCallback(() => {
    let searchValue = form.getValues("search");
    if (degrees)
      searchValue = assemblyDms({
        ...fields.reduce((acc, field) => {
          acc[field] = form.getValues(field);
          return acc;
        }, {} as any),
      } as any);
    else if (decimals)
      searchValue = assemblyLatLng(
        form.getValues("lat"),
        form.getValues("long"),
      );
    else if (utm) {
      searchValue = assemblyUTM({
        x: form.getValues("utm.x"),
        y: form.getValues("utm.y"),
        proj: form.getValues("utm.proj"),
      });
    }
    form.setValue("search", searchValue);
  }, [decimals, degrees, utm, form]);

  const sideContext = useFormContext().watch("sideBar");
  if (sideContext?.withoutLateral) return null;

  return (
    <div className="absolute left-24 top-2 flex  flex-col gap-2 rounded-lg max-lg:hidden">
      <div className="flex w-fit rounded-lg bg-background">
        <div className="flex w-full flex-col gap-2 p-1">
          <Form {...form}>
              {inline && <InlineInput />}
              {decimals && <LatLngInputs />}
              {degrees && <DmsInputs />}
              {utm && <UTMInputs />}
          </Form>
        </div>
        <div className="flex items-start justify-center gap-4 p-2">
          {focus && (
            <div className="rounded-md bg-Secondary-25 p-2 hover:bg-Secondary-50">
              <GrClose className="cursor-pointer" onClick={clear} />
              <span className="h-[70%] w-[1px] bg-Neutral-200" />
            </div>
          )}

          <div className="flex h-8 gap-2">
            <MenuGraus />
            <div
              onClick={handleSearchCoordinates}
              className="cursor-pointer rounded-md bg-slate-600 p-2 hover:bg-slate-700"
            >
              <BiSearch className="text-white" />
            </div>
            {target && (
              <div className="cursor-pointer rounded-md p-2 hover:bg-slate-100">
                <button onClick={handleRemoveMarker} title="Limpar marcador">
                  <FaMapMarkerAlt size={""} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {(buscou || data?.length || histories?.length) && (
        <div className={cn("flex", search || focus ? "" : "hidden")}>
          <div className="w-full rounded-lg bg-background p-4">
            {!!data?.length && (
              <div className="h-52 w-full overflow-auto">
                {data?.map((s: any, i: number) => (
                  <div key={`res-${s.place_id ?? i}-${i}`}>
                    <p
                      className="cursor-pointer rounded-md p-2 hover:bg-Primary-50"
                      onClick={() => setTarget(s)}
                    >
                      {s.rotulo && (
                        <span className="mr-2 rounded bg-slate-100 px-1 text-xs text-slate-600">
                          {s.rotulo}
                        </span>
                      )}
                      {s.display_name}
                    </p>
                    <hr className="my-2" />
                  </div>
                ))}
              </div>
            )}

            {buscou && !data?.length && (
              <p className="p-2 text-sm text-slate-500">
                {isFetching
                  ? "Buscando..."
                  : isError
                    ? "Não foi possível buscar agora. Tente de novo."
                    : "Nenhum resultado em São Paulo. Tente outro nome."}
              </p>
            )}
            <hr />
            {!!histories?.length && (
              <div className="w-full">
                <p className="my-2 font-bold text-Primary-600">
                  Ultima pesquisa:
                </p>
                <div className="max-h-52 overflow-auto">
                  {histories?.map((s: any) => (
                    <>
                      <p
                        key={`history-${s.display_name}`}
                        className="cursor-pointer rounded-md p-2 text-Primary-600 hover:bg-Primary-50"
                        onClick={() => setTarget(s)}
                      >
                        {s.display_name.slice(0, 40)}
                        {s.display_name.length > 40 ? "..." : ""}
                      </p>
                      <hr className="my-2" />
                    </>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

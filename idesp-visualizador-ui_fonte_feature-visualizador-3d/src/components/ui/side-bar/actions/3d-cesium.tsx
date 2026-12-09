/* eslint-disable @typescript-eslint/no-explicit-any */
import { Tooltip } from "antd";
import { useFormContext } from "react-hook-form";
import { BiWorld } from "react-icons/bi";
import {
  CesiumPreview,
  MAP_CLOCK_KEY,
  MAP_TYPE_KEY,
  useMapType
} from "../../../Map/leaflet";
import { BsFillClockFill } from "react-icons/bs";
import { useMap } from "../../../../store/mapContextStore";

export const CesiumToggle = () => {
  const form = useFormContext();
  const type = useMapType();
  const mapa2D = useMap();

  const toggle = () => {
    const value = type.isCesium ? "" : CesiumPreview.displayName;

    // Ao entrar no 3D, a câmera parte de onde o 2D está, e não da última busca
    // ou da extensão inicial. Com o 2D muito afastado (mais de 30° de largura,
    // ex.: o mapa-múndi), mantém a extensão atual, que no mínimo é o estado.
    if (!type.isCesium && mapa2D) {
      const vista = mapa2D.getBounds();
      if (vista.getEast() - vista.getWest() <= 30)
        form.setValue("map-extent", [
          [vista.getNorth(), vista.getEast()],
          [vista.getSouth(), vista.getWest()]
        ]);
    }

    // Ao entrar no 3D, todas as pastas do painel Camadas começam fechadas
    // (09/12, Renato). Só no clique do globo: dentro do 3D elas abrem normalmente.
    if (!type.isCesium) {
      const pastas = form.getValues("folders");
      if (Array.isArray(pastas))
        form.setValue(
          "folders",
          pastas.map((pasta: any) => ({ ...pasta, open: false }))
        );
    }

    form.setValue(MAP_TYPE_KEY, value);
  };

  const toggleClock = () => {
    const value = form.getValues(MAP_CLOCK_KEY);
    form.setValue(MAP_CLOCK_KEY, !value);
  };

  return (
    <>
      <Tooltip title="Visualizar em 3D" placement="right">
        <button
          className="mb-2 flex justify-center rounded-md border-none bg-[#E9E6DD] p-1 outline-none hover:bg-[#DCD8CB]"
          onClick={toggle}
        >
          {type.isCesium ? (
            <BiWorld size={20} color="blue" />
          ) : (
            <BiWorld size={20} color="gray" />
          )}
        </button>
      </Tooltip>
      {type.isCesium && (
        <Tooltip title="Controle de Tempo" placement="right">
          <button
            className="mb-2 flex justify-center rounded-md border-none bg-[#E9E6DD] p-1 outline-none hover:bg-[#DCD8CB]"
            onClick={toggleClock}
          >
            <BsFillClockFill size={20} color="gray" />
          </button>
        </Tooltip>
      )}
    </>
  );
};

CesiumToggle.pluginName = "Visualizar em 3D";

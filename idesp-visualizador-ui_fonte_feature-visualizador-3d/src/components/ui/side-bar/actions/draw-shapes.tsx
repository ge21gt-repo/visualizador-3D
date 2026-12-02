import "leaflet-draw";
import "leaflet-draw/dist/leaflet.draw.css";
import { RiShapesLine } from "react-icons/ri";
import {
  useDrawActive,
  useMapContextActions
} from "../../../../store/mapContextStore";
import { Tooltip } from "antd";

export const DrawShapesBtn = () => {
  const { setDrawActive, setPolylineActive } = useMapContextActions();
  const drawActive = useDrawActive();

  const handleDraw = () => {
    setDrawActive(!drawActive);
    setPolylineActive(false);
  };

  return (
    <Tooltip title="Ferramenta desenho" placement="right">
      <button
        onClick={handleDraw}
        className="mb-2 flex justify-center rounded-md border-none bg-[#E9E6DD] p-1 outline-none hover:bg-[#DCD8CB]"
      >
        <RiShapesLine size={20} color="gray" />
      </button>
    </Tooltip>
  );
};

DrawShapesBtn.pluginName = "Ferramenta desenho";

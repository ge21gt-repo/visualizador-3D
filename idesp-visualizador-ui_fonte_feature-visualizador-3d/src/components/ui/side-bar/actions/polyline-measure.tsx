import { BiRuler } from "react-icons/bi";
import {
  useMapContextActions,
  usePolylineActive
} from "../../../../store/mapContextStore";
import { Tooltip } from "antd";

export const PolylineMeasure = () => {
  const { setPolylineActive, setDrawActive } = useMapContextActions();
  const polylineActive = usePolylineActive();

  const handleSegmentAction = () => {
    setPolylineActive(!polylineActive);
    setDrawActive(false);
  };

  return (
    <Tooltip title="Ferramenta medir" placement="right">
      <button
        onClick={handleSegmentAction}
        className="mb-2 flex justify-center rounded-md border-none bg-[#E9E6DD] p-1 outline-none hover:bg-[#DCD8CB]"
      >
        <BiRuler size={20} color="gray" />
      </button>
    </Tooltip>
  );
};

PolylineMeasure.pluginName = "Ferramenta medir";

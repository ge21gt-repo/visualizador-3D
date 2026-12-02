import { useMap } from "react-leaflet";
import PLusIcon from "../../../assets/plus_button.svg";
import MinusIcon from "../../../assets/minus_button.svg";

export const CustomZoomControl = () => {
  const map = useMap();

  return (
    <div className="flex flex-col gap-2 p-1 bg-white rounded-md">
      <button className="bg-white p-1" onClick={() => map.zoomIn()}>
        <img src={PLusIcon} alt="" />
      </button>
      <hr className="w-2/3 mx-auto border-grey-400 " />
      <button className="bg-white p-1" onClick={() => map.zoomOut()}>
        <img src={MinusIcon} alt="" />
      </button>
    </div>
  );
};

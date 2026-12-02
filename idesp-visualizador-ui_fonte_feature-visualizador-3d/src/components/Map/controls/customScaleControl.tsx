import { useEffect, useState } from "react";
import { useMap } from "react-leaflet";
import { convertDMS } from "../../../utils/convertDMS";
import ArrowRight from "../../../assets/arrow-right.svg";

export const CustomScaleControl = () => {
  const map = useMap();
  const [scale, setScale] = useState(0);
  const [mousePosition, setMousePosition] = useState({ lat: "", lng: "" });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const updateScale = () => {
      const zoom = map.getZoom();
      const scale =
        (40075016.686 *
          Math.abs(Math.cos((map.getCenter().lat * Math.PI) / 180))) /
        Math.pow(2, zoom + 8);
      setScale(scale);
    };

    map.on("zoomend", updateScale);
    updateScale();

    return () => {
      map.off("zoomend", updateScale);
    };
  }, [map]);

  useEffect(() => {
    const mouseMoveHandler = (e: any) => {
      const [latDMS, lngDMS] = convertDMS(e.latlng.lat, e.latlng.lng);
      setMousePosition({ lat: latDMS, lng: lngDMS });
    };

    map.on("mousemove", mouseMoveHandler);

    // Clean up the event handler when the component is unmounted
    return () => {
      map.off("mousemove", mouseMoveHandler);
    };
  }, [map]);

  const lengthInMeters = scale * 100;
  let displayScale;
  if (lengthInMeters > 5000) {
    displayScale = (lengthInMeters / 1000).toFixed(2) + " km";
  } else {
    displayScale = lengthInMeters.toFixed(2) + " m";
  }
  return (
    <div className="bg-white flex items-center justify-center w-9 p-1 rounded-md">
      <button
        className="text-white  outline-none z-50"
        onClick={() => setIsOpen(!isOpen)}
      >
        <img className="" src={ArrowRight} alt="" />
      </button>
      {isOpen && (
        <div
          className="flex items-center space-x-4 bg-[rgba(255,255,255,0.75)] w-[550px] rounded-md absolute -bottom-1 right-0 p-1"
          style={{
            transform: isOpen ? "translateX(0)" : "translateX(100%)",
          }}
        >
          <div className="flex flex-col items-center">
            <div className="text-black text-xs">{displayScale}</div>
            <div
              className="m-1"
              style={{
                width: "100px",
                height: "2px",
                backgroundColor: "black",
              }}
            ></div>
          </div>
          <div className="bg-white rounded-md m-1">
            <div className="text-[#6A7790] text-xs px-1 ">
              Lat: {mousePosition.lat} Lng: {mousePosition.lng}
            </div>
          </div>
          <div className="text-[#39465B] font-normal text-xs absolute right-12">
            IGC-IDESP © copyright 2023
          </div>
        </div>
      )}
    </div>
  );
};

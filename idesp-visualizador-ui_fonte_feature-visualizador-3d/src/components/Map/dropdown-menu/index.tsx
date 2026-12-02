import { useEffect, useState } from "react";
import { MdOutlineSettings } from "react-icons/md";
import { useCoordinateActions, useFocus } from "../../../store/coordinateStore";
import { Tag } from "antd";

export const MenuGraus = () => {
  const [showDropdown, setShowDropdown] = useState(false);
  const { setDecimals, setDegrees, setInline, setUTM, setGoogle } =
    useCoordinateActions();

  const focus = useFocus();

  const handleButtonClick = () => {
    setShowDropdown((prevState) => !prevState);
  };

  useEffect(() => {
    if (focus) {
      setShowDropdown(false);
    }
  }, [focus]);

  const handleDegrees = () => {
    setShowDropdown(false);
    setDegrees(true);
  };

  const handleDecimals = () => {
    setShowDropdown(false);
    setDecimals(true);
  };

  const handleInline = () => {
    setShowDropdown(false);
    setInline(true);
  };

  const handleGoogleInline = () => {
    setShowDropdown(false);
    setGoogle(true);
  };

  const handleUTM = () => {
    setShowDropdown(false);
    setUTM(true);
  };

  return (
    <div className="">
      <button onClick={handleButtonClick}>
        <div className="cursor-pointer rounded-md p-2 hover:bg-slate-100">
          <MdOutlineSettings className="" />
        </div>
      </button>
      {(showDropdown) && (
        <div className="absolute right-0 mt-2 w-64 origin-top-right overflow-visible rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
          <div className="py-1">
            <div
              onClick={handleGoogleInline}
              className="flex justify-between items-center cursor-pointer px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
            >
              BUSCA GOOGLE <Tag color="blue">Apenas Endereços</Tag>
            </div>
            <div
              onClick={handleInline}
              className="block cursor-pointer px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
            >
              BUSCA RÁPIDA
            </div>
            <div
              onClick={handleDecimals}
              className="block cursor-pointer px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
            >
              GRAUS DECIMAIS
            </div>
            <div
              onClick={handleDegrees}
              className="block cursor-pointer px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
            >
              GRAUS, MINUTOS E SEGUNDOS
            </div>
            <div
              onClick={handleUTM}
              className="block cursor-pointer px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
            >
              UTM
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import { Tooltip } from "antd";
import { convertDMS } from "../../../../utils/convertDMS";
import { IoClose } from "react-icons/io5";
import { useFormContext } from "react-hook-form";

export function Header({ title, latLng, children, onClose, midHeader }: any) {
  const [latDMS, lngDMS] = convertDMS(latLng?.lat, latLng?.lng);

  const titleSmall = title?.length > 40 ? title?.slice(0, 40) + "..." : title;
  const form = useFormContext();

  const close = () => {
    form.setValue("identify", null);
    onClose();
  };

  return (
    <header className="border-b border-dashed border-Secondary-600 pb-2">
      <div className="w-full flex justify-between items-center">
        <Tooltip title={title}>
          <h1 className="text-Primary-600 font-bold text-lg">{titleSmall}</h1>
        </Tooltip>
        {midHeader}
        {onClose && (
          <IoClose size={18} className="cursor-pointer" onClick={close} />
        )}
      </div>
      {latLng && (
        <span className="text-sm">
          Lat: {latDMS} Long: {lngDMS}
        </span>
      )}
      {children}
    </header>
  );
}

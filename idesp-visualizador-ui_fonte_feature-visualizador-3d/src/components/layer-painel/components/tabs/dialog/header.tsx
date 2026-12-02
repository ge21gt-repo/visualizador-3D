import { IoMdClose } from "react-icons/io";
import { HiOutlineAnnotation } from "react-icons/hi";
import { usePainel } from "../../../hook";

import { useLocation, useNavigate } from "react-router-dom";
import { uriBuilderByLocation } from "../../../../../utils/cn";
import { Dialogs } from ".";

export function Header() {
  const { toggle } = usePainel();
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <div className="flex h-[50px] items-center justify-between p-2">
      <HiOutlineAnnotation size={24} />
      <p>Diálogos</p>
      <div
        className="cursor-pointer rounded bg-Primary-50 p-1"
        onClick={() => {
          navigate(uriBuilderByLocation(location, { dialogId: null }));
          toggle(Dialogs.displayName);
        }}
      >
        <IoMdClose size={24} />
      </div>
    </div>
  );
}

import { IoMdClose } from "react-icons/io";
import { SlLayers } from "react-icons/sl";
import { usePainel } from "../../../hook";
import { TabsBoard } from ".";

export function Header() {
  const { toggle } = usePainel();
  return (
    <div className="h-[50px] flex justify-between items-center p-2">
      <SlLayers size={24} />
      <p>Camadas</p>
      <div
        className="p-1 bg-Primary-50 rounded cursor-pointer"
        onClick={() => toggle(TabsBoard.displayName)}
      >
        <IoMdClose size={24} />
      </div>
    </div>
  );
}

import { IoMdClose } from "react-icons/io";
import { TiPinOutline } from "react-icons/ti";
import { usePainel } from "../../../../../hook";
import { Annotation } from "..";

export function Header() {
  const { toggle } = usePainel();
  return (
    <div className="h-[50px] flex justify-between items-center p-2">
      <TiPinOutline size={24} />
      <p>Anotações</p>
      <div
        className="p-1 bg-Primary-50 rounded cursor-pointer"
        onClick={() => toggle(Annotation.displayName)}
      >
        <IoMdClose size={24} />
      </div>
    </div>
  );
}

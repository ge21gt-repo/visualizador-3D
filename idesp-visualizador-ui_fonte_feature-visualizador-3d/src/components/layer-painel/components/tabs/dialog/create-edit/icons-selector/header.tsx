import { IoMdClose } from "react-icons/io";
import { TiPinOutline } from "react-icons/ti";
import { usePainel } from "../../../../../hook";
import { Dialog } from "..";

export function Header() {
  const { toggle } = usePainel();
  return (
    <div className="flex h-[50px] items-center justify-between p-2">
      <TiPinOutline size={24} />
      <p>Diálogos</p>
      <div
        className="cursor-pointer rounded bg-Primary-50 p-1"
        onClick={() => toggle(Dialog.displayName)}
      >
        <IoMdClose size={24} />
      </div>
    </div>
  );
}

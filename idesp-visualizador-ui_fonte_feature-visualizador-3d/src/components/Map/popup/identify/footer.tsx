import { BiInfoCircle } from "react-icons/bi";
import { HiDotsVertical } from "react-icons/hi";
import { MdKeyboardArrowRight, MdOpenInFull } from "react-icons/md";
import { Button } from "../../../ui/button";
import { TriggerFullscreen } from "./dialog-fullscreen";

export function Footer(props: any) {
  return (
    <footer className="flex justify-between pt-4 text-lg">
      <div className="flex items-center gap-2">
        <div className="p-2 hover:bg-Primary-50 rounded cursor-pointer">
          <HiDotsVertical />
        </div>
        {!props?.isFullscreen && (
          <TriggerFullscreen {...props}>
            <div className="p-2 hover:bg-Primary-50 rounded cursor-pointer">
              <MdOpenInFull />
            </div>
          </TriggerFullscreen>
        )}
        <div className="p-2 hover:bg-Primary-50 rounded cursor-pointer">
          <BiInfoCircle />
        </div>
      </div>
      <Button>
        Ver detalhes <MdKeyboardArrowRight className="text-xl font-bold" />
      </Button>
    </footer>
  );
}

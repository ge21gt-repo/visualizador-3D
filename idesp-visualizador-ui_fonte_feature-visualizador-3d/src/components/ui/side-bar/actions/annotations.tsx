import { TiPinOutline } from "react-icons/ti";
import { usePainel } from "../../../layer-painel/hook";
import { Annotations } from "../../../layer-painel/components/tabs";
import { Tooltip } from "antd";
import { useKc } from "../../../../service/auth/useKc";

export const AnnotationsBtn = () => {
  const { toggle } = usePainel();
  const { isAuthenticaded } = useKc();

  if (!isAuthenticaded) {
    return null;
  }
  
  return (
    <Tooltip title="Anotações" placement="right">
      <button
        className="mb-2 flex justify-center rounded-md border-none bg-[#E9E6DD] p-1 outline-none hover:bg-[#DCD8CB]"
        onClick={() => toggle(Annotations.displayName)}
      >
        <TiPinOutline size={20} color="gray" />
      </button>
    </Tooltip>
  );
};

AnnotationsBtn.pluginName = "Anotações";

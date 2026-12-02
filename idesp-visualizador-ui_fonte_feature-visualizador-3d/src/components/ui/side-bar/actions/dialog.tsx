import { Tooltip } from "antd";
import { Dialogs } from "../../../layer-painel/components/tabs/dialog";
import { usePainel } from "../../../layer-painel/hook";
import { FaRegMessage } from "react-icons/fa6";
import { useKc } from "../../../../service/auth/useKc";

export const DialogBtn = () => {
  const { toggle } = usePainel();
  const { isAuthenticaded } = useKc();

  if (!isAuthenticaded) {
    return null;
  }
  return (
    <Tooltip title="Crie diálogos" placement="right">
      <button
        className="mb-2 flex justify-center rounded-md border-none bg-[#E9E6DD] p-1 outline-none hover:bg-[#DCD8CB]"
        onClick={() => toggle(Dialogs.displayName)}
      >
        <FaRegMessage size={20} color="gray" />
      </button>
    </Tooltip>
  );
};

DialogBtn.pluginName = "Diálogos";

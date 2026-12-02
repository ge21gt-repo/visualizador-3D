import { LucidePrinter } from "lucide-react";
import {
  useMapfishPrintApps,
  useReport
} from "../../../Map/mapfish-print/use-report";
import { Tooltip } from "antd";

export const PrintContextBtn = () => {
  const { openReport } = useReport();
  const { apps } = useMapfishPrintApps();

  if (!apps.length || typeof apps !== "object") return null;

  return (
    <Tooltip title="Imprimir mapa" placement="right">
      <button
        onClick={openReport}
        className="mb-2 flex justify-center rounded-md border-none bg-[#E9E6DD] p-1 outline-none hover:bg-[#DCD8CB]"
      >
        <LucidePrinter size={20} className="text-Secondary-700" />
      </button>
    </Tooltip>
  );
};

PrintContextBtn.pluginName = "Imprimir mapa";

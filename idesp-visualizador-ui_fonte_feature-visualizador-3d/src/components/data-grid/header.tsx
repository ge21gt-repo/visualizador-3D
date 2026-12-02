import { GrClose } from "react-icons/gr";
import { getTitle } from "../layer-painel/components/folder/folder-item";
import { useLayer } from "../layer-painel/components/folder/hook";
import { usePainelDataGrid } from "./hook/usePainelDataGrid";

export function DataGridHeader() {
  const { toggle, service } = usePainelDataGrid();
  const { data, isSuccess } = useLayer(service);

  if (!isSuccess) return null;
  return (
    <div className="flex justify-center items-center w-full h-12 bg-Secondary-50 px-4 border-b border-Secondary-600">
      {getTitle(data)}
    </div>
  );
}

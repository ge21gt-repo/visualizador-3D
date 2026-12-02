import { useFormContext } from "react-hook-form";
import { BaseLayerBoard } from "../../base-layer/board";
import { FilterBoard } from "../../filter";
import { FolderBoard } from "../../folder/board";

export function ActivesBoard() {
  const form = useFormContext();

  const data = form.watch();

  if (!data) {
    return <div className="bg-Primary-50 h-full rounded mx-3"></div>;
  }

  return (
    <>
      <FilterBoard />
      <div className="h-full overflow-auto">
        <FolderBoard folders={data.folders} />
      </div>
      <BaseLayerBoard />
    </>
  );
}

import { GrAppsRounded } from "react-icons/gr";
import { Catalog } from "../Catalog";

export const CatalogAction = () => {
  return (
    <Catalog
      children={
        <button className="group mb-2 flex items-center justify-center rounded border-none p-2 outline-none hover:bg-[#DCD8CB]">
          <GrAppsRounded className="h-7 w-7 text-Secondary-700 group-hover:text-Secondary-900" />
        </button>
      }
    />
  );
};

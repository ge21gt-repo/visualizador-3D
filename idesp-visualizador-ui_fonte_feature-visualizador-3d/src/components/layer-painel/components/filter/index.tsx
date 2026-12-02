import { Switch } from "antd";
import { Input } from "../../../ui/input";
import { Controller, useFormContext } from "react-hook-form";
import { GrClose } from "react-icons/gr";

export function FilterBoard() {
  const form = useFormContext();
  
  const clearFilter = () => {
    form.setValue('filter-layers-painel', '');
    form.setValue('filter-hidden-layers-painel', false);
  };

  return (
    <div className="flex flex-col gap-3 mb-2">
      <div className="w-full h-7 relative">
        <Input
          className="rounded w-full"
          type="text"
          placeholder="Filtrar camadas"
          {...form.register("filter-layers-painel")}
        />
        <GrClose 
          className="absolute right-6 top-[50%] translate-y-[-50%] cursor-pointer hover:text-gray-600" 
          onClick={clearFilter}
        />
      </div>
      
      <div className="flex justify-start items-center gap-2 ps-3 pt-2">
        <Controller
          name="filter-hidden-layers-painel"
          control={form.control}
          render={({ field }) => (
            <>
              <Switch {...field} checked={field.value} />
              <p>Ocultar todas</p>
            </>
          )}
        />
      </div>
    </div>
  );
}